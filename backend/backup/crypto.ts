import crypto from 'node:crypto';
import zlib from 'node:zlib';

/**
 * Authenticated envelope format for Daneshgahe Omran encrypted PostgreSQL backups.
 *
 * Binary layout:
 *   [0..7]   Magic ASCII "OMRANBK1" (8 bytes)
 *   [8]      Format version = 1 (1 byte)
 *   [9]      Flags: bit 0 = gzip compressed, bit 1 = kdf mode (0=HKDF-SHA256 hex key, 1=scrypt passphrase)
 *   [10..25] Random per-archive salt (16 bytes)
 *   [26..37] Random AES-256-GCM IV (12 bytes)
 *   [38..53] AES-256-GCM Auth Tag (16 bytes)
 *   [54..]   Ciphertext (variable)
 *
 * Header bytes [0..37] are bound as AES-GCM Additional Authenticated Data (AAD),
 * so any tampering with magic, version, flags, salt, IV, or ciphertext immediately fails decryption.
 */

export const BACKUP_MAGIC = Buffer.from('OMRANBK1', 'ascii');
export const BACKUP_FORMAT_VERSION = 1;
const FLAG_GZIP = 0x01;
const FLAG_SCRYPT_PASSPHRASE = 0x02;
const SALT_LEN = 16;
const IV_LEN = 12;
const TAG_LEN = 16;
const HEADER_LEN = BACKUP_MAGIC.length + 1 + 1 + SALT_LEN + IV_LEN; // 38 bytes
const MIN_ARCHIVE_LEN = HEADER_LEN + TAG_LEN; // 54 bytes
const MIN_PASSPHRASE_LEN = 24;

const FORBIDDEN_KEY_SNIPPETS = ['change_me', 'changeme', 'dev_password', 'example_key', 'placeholder'];

export interface BackupManifest {
  formatVersion: 1;
  archiveFormat: 'OMRANBK1-AES256GCM';
  createdAt: string;
  archiveFilename: string;
  dumpFormat: 'pg_dump_custom' | 'tombstone_ledger_json' | 'synthetic_snapshot';
  plaintextSha256: string;
  ciphertextSha256: string;
  plaintextBytes: number;
  ciphertextBytes: number;
  kdf: 'hkdf-sha256' | 'scrypt';
  compressed: boolean;
  tombstoneCount?: number;
}

export interface EncryptResult {
  archive: Buffer;
  plaintextSha256: string;
  ciphertextSha256: string;
  plaintextBytes: number;
  ciphertextBytes: number;
  kdf: 'hkdf-sha256' | 'scrypt';
}

export interface DecryptResult {
  plaintext: Buffer;
  plaintextSha256: string;
  kdf: 'hkdf-sha256' | 'scrypt';
  compressed: boolean;
}

export function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function validateBackupKeyMaterial(rawKey: string): { mode: 'hex256' | 'passphrase'; trimmed: string } {
  const trimmed = rawKey.trim();
  const lower = trimmed.toLowerCase();
  for (const forbidden of FORBIDDEN_KEY_SNIPPETS) {
    if (lower.includes(forbidden)) {
      throw new Error('BACKUP_ENCRYPTION_KEY must not contain placeholder values');
    }
  }
  if (/^[0-9a-f]{64}$/i.test(trimmed)) {
    return { mode: 'hex256', trimmed };
  }
  if (trimmed.length < MIN_PASSPHRASE_LEN) {
    throw new Error(
      `BACKUP_ENCRYPTION_KEY must be either a 64-character hex 256-bit key or a passphrase of at least ${MIN_PASSPHRASE_LEN} characters`
    );
  }
  return { mode: 'passphrase', trimmed };
}

function deriveAesKey(rawKey: string, salt: Buffer, forceKdf?: 'hkdf-sha256' | 'scrypt'): { key: Buffer; kdf: 'hkdf-sha256' | 'scrypt' } {
  const parsed = validateBackupKeyMaterial(rawKey);
  const useScrypt = forceKdf ? forceKdf === 'scrypt' : parsed.mode === 'passphrase';

  if (!useScrypt) {
    if (parsed.mode !== 'hex256') {
      throw new Error('Archive expects a 64-character hex 256-bit key (HKDF-SHA256 mode)');
    }
    const masterKey = Buffer.from(parsed.trimmed, 'hex');
    const derived = crypto.hkdfSync(
      'sha256',
      masterKey,
      salt,
      Buffer.from('daneshgahe-omran-pg-backup-v1', 'utf8'),
      32
    );
    return { key: Buffer.from(derived), kdf: 'hkdf-sha256' };
  }

  const derived = crypto.scryptSync(parsed.trimmed, salt, 32, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return { key: derived, kdf: 'scrypt' };
}

export function encryptBackupBuffer(
  plaintext: Buffer,
  rawKey: string,
  options?: { compress?: boolean }
): EncryptResult {
  const compress = options?.compress ?? true;
  const salt = crypto.randomBytes(SALT_LEN);
  const iv = crypto.randomBytes(IV_LEN);
  const { key, kdf } = deriveAesKey(rawKey, salt);

  const payload = compress ? zlib.gzipSync(plaintext, { level: 6 }) : plaintext;
  const flags = (compress ? FLAG_GZIP : 0) | (kdf === 'scrypt' ? FLAG_SCRYPT_PASSPHRASE : 0);

  const header = Buffer.allocUnsafe(HEADER_LEN);
  BACKUP_MAGIC.copy(header, 0);
  header.writeUInt8(BACKUP_FORMAT_VERSION, 8);
  header.writeUInt8(flags, 9);
  salt.copy(header, 10);
  iv.copy(header, 26);

  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(header);
  const encrypted = Buffer.concat([cipher.update(payload), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const archive = Buffer.concat([header, authTag, encrypted]);
  return {
    archive,
    plaintextSha256: sha256Hex(plaintext),
    ciphertextSha256: sha256Hex(archive),
    plaintextBytes: plaintext.byteLength,
    ciphertextBytes: archive.byteLength,
    kdf,
  };
}

export function decryptBackupBuffer(
  archive: Buffer,
  rawKey: string,
  expectedManifest?: Pick<BackupManifest, 'ciphertextSha256' | 'plaintextSha256'>
): DecryptResult {
  if (archive.byteLength < MIN_ARCHIVE_LEN) {
    throw new Error('Encrypted backup archive is truncated or invalid');
  }

  if (expectedManifest?.ciphertextSha256) {
    const actualCipherSha = sha256Hex(archive);
    const a = Buffer.from(actualCipherSha, 'hex');
    const b = Buffer.from(expectedManifest.ciphertextSha256, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new Error('Backup ciphertext SHA-256 mismatch — archive may be corrupted or tampered');
    }
  }

  const magic = archive.subarray(0, 8);
  if (!magic.equals(BACKUP_MAGIC)) {
    throw new Error('Invalid backup archive header magic');
  }

  const version = archive.readUInt8(8);
  if (version !== BACKUP_FORMAT_VERSION) {
    throw new Error(`Unsupported backup archive version: ${version}`);
  }

  const flags = archive.readUInt8(9);
  const compressed = (flags & FLAG_GZIP) !== 0;
  const kdf: 'hkdf-sha256' | 'scrypt' = (flags & FLAG_SCRYPT_PASSPHRASE) !== 0 ? 'scrypt' : 'hkdf-sha256';
  const header = archive.subarray(0, HEADER_LEN);
  const salt = archive.subarray(10, 26);
  const iv = archive.subarray(26, 38);
  const authTag = archive.subarray(38, 54);
  const ciphertext = archive.subarray(54);

  const { key } = deriveAesKey(rawKey, salt, kdf);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(header);
  decipher.setAuthTag(authTag);

  let payload: Buffer;
  try {
    payload = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    throw new Error('Backup decryption failed — invalid key or authenticated ciphertext tampered');
  }

  const plaintext = compressed ? zlib.gunzipSync(payload) : payload;
  const plaintextSha256 = sha256Hex(plaintext);

  if (expectedManifest?.plaintextSha256) {
    const a = Buffer.from(plaintextSha256, 'hex');
    const b = Buffer.from(expectedManifest.plaintextSha256, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new Error('Decrypted backup plaintext SHA-256 mismatch');
    }
  }

  return { plaintext, plaintextSha256, kdf, compressed };
}
