import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildBackupManifestFilename, type RetentionPlan, planBackupRetention } from './retention.ts';

const execFileAsync = promisify(execFile);

const SAFE_FILENAME_RE = /^[A-Za-z0-9._-]+$/;

export function assertSafeArtifactFilename(filename: string): void {
  if (!SAFE_FILENAME_RE.test(filename) || filename.includes('..')) {
    throw new Error(`Unsafe backup artifact filename rejected: ${filename}`);
  }
}

export interface BackupStorageTarget {
  readonly label: string;
  writeArtifact(filename: string, data: Buffer): Promise<string>;
  readArtifact(filename: string): Promise<Buffer>;
  listArtifacts(): Promise<string[]>;
  deleteArtifact(filename: string): Promise<void>;
}

/**
 * Local or mounted off-host directory storage target (NFS, encrypted volume, rsync target).
 * Writes atomically via temp file + rename and restricts file permissions to 0600.
 */
export class LocalDirectoryBackupTarget implements BackupStorageTarget {
  readonly label: string;
  private readonly dirPath: string;

  constructor(dirPath: string) {
    this.dirPath = path.resolve(dirPath);
    this.label = `dir:${this.dirPath}`;
  }

  private resolveSafePath(filename: string): string {
    assertSafeArtifactFilename(filename);
    const fullPath = path.resolve(this.dirPath, filename);
    if (!fullPath.startsWith(this.dirPath + path.sep) && fullPath !== this.dirPath) {
      throw new Error(`Path traversal rejected for artifact: ${filename}`);
    }
    return fullPath;
  }

  async writeArtifact(filename: string, data: Buffer): Promise<string> {
    await fs.mkdir(this.dirPath, { recursive: true, mode: 0o700 });
    const targetPath = this.resolveSafePath(filename);
    const tempPath = `${targetPath}.tmp-${process.pid}-${Date.now()}`;
    await fs.writeFile(tempPath, data, { mode: 0o600 });
    await fs.rename(tempPath, targetPath);
    return targetPath;
  }

  async readArtifact(filename: string): Promise<Buffer> {
    const targetPath = this.resolveSafePath(filename);
    return fs.readFile(targetPath);
  }

  async listArtifacts(): Promise<string[]> {
    try {
      const entries = await fs.readdir(this.dirPath);
      return entries.filter((name) => SAFE_FILENAME_RE.test(name));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw err;
    }
  }

  async deleteArtifact(filename: string): Promise<void> {
    const targetPath = this.resolveSafePath(filename);
    await fs.rm(targetPath, { force: true });
  }
}

export interface S3UploadConfig {
  bucketUri: string; // e.g., s3://omran-backups-offhost/pg
  endpointUrl?: string; // e.g., https://s3.ir-thr-at1.arvanstorage.ir or R2 / MinIO / Hetzner
  cliBinary?: 'aws' | 'rclone';
}

/**
 * Vendor-neutral off-host S3-compatible replication helper using execFile argv arrays (zero shell interpolation).
 * Works with ArvanCloud Object Storage, Cloudflare R2, MinIO, Backblaze B2, Hetzner Object Storage, or AWS S3.
 */
export async function syncArtifactToOffHostS3(localFilePath: string, filename: string, cfg: S3UploadConfig): Promise<void> {
  assertSafeArtifactFilename(filename);
  const bucketBase = cfg.bucketUri.replace(/\/+$/, '');
  if (!/^s3:\/\/[a-z0-9][a-z0-9.-]{1,62}(\/[A-Za-z0-9._/-]*)?$/.test(bucketBase)) {
    throw new Error('Invalid S3 bucket URI format (expected s3://bucket[/prefix])');
  }
  const destUri = `${bucketBase}/${filename}`;

  if (cfg.cliBinary === 'rclone') {
    const rcloneDest = bucketBase.replace(/^s3:\/\//, 'offhost:') + '/';
    await execFileAsync('rclone', ['copyto', localFilePath, `${rcloneDest}${filename}`], {
      timeout: 120_000,
    });
    return;
  }

  const args = ['s3', 'cp', localFilePath, destUri, '--only-show-errors'];
  if (cfg.endpointUrl) {
    if (!/^https:\/\/[^\s]+$/i.test(cfg.endpointUrl)) {
      throw new Error('S3 endpointUrl must be a valid https:// URL');
    }
    args.push('--endpoint-url', cfg.endpointUrl);
  }
  await execFileAsync('aws', args, { timeout: 120_000 });
}

export async function applyRetentionPruning(
  target: BackupStorageTarget,
  options?: { now?: Date; retentionDays?: number; minKeepCount?: number }
): Promise<RetentionPlan> {
  const allFiles = await target.listArtifacts();
  const plan = planBackupRetention(allFiles, options);
  for (const archiveName of plan.prune) {
    await target.deleteArtifact(archiveName);
    await target.deleteArtifact(buildBackupManifestFilename(archiveName));
  }
  return plan;
}
