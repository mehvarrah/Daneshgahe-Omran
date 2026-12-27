import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { InMemoryMailTransport } from '../infra/mail/transport.ts';
import {
  dispatchBackupFailureAlert,
  isAllowedAlertWebhookUrl,
  redactBackupErrorMessage,
} from './alerts.ts';
import {
  decryptBackupBuffer,
  encryptBackupBuffer,
  validateBackupKeyMaterial,
} from './crypto.ts';
import { parsePostgresUrlForCli } from './pg_backup.ts';
import {
  buildBackupArchiveFilename,
  buildBackupManifestFilename,
  MAX_ENCRYPTED_BACKUP_RETENTION_DAYS,
  planBackupRetention,
} from './retention.ts';
import {
  applyRetentionPruning,
  assertSafeArtifactFilename,
  LocalDirectoryBackupTarget,
} from './storage.ts';
import {
  decryptAndParseTombstoneLedger,
  findResurrectedUserIds,
  normalizeEmailForTombstone,
  serializeAndEncryptTombstoneLedger,
  sha256HexUtf8,
} from './tombstone_guard.ts';

test('Phase 10 Crypto: AES-256-GCM round-trip preserves Persian UTF-8 payloads (hex key & passphrase) and rejects tampering', () => {
  const hexKey = crypto.randomBytes(32).toString('hex');
  const passphrase = 'Omran-ColdEscrow-Passphrase-2026!#99';
  const sampleSql = Buffer.from(
    '-- Daneshgahe Omran Backup UTF-8\nINSERT INTO lesson_notes VALUES (\'فصل ۸ چوپرا — طیف پاسخ الاستیک و قاب ۲بعدی\');\n',
    'utf8'
  );

  // 1. Hex 256-bit key (HKDF-SHA256)
  const encHex = encryptBackupBuffer(sampleSql, hexKey);
  assert.equal(encHex.kdf, 'hkdf-sha256');
  assert.notEqual(encHex.archive.toString('utf8').includes('چوپرا'), true);
  const decHex = decryptBackupBuffer(encHex.archive, hexKey, {
    ciphertextSha256: encHex.ciphertextSha256,
    plaintextSha256: encHex.plaintextSha256,
  });
  assert.equal(decHex.plaintext.toString('utf8'), sampleSql.toString('utf8'));
  assert.equal(decHex.plaintextSha256, encHex.plaintextSha256);

  // 2. Strong passphrase (scrypt)
  const encPass = encryptBackupBuffer(sampleSql, passphrase);
  assert.equal(encPass.kdf, 'scrypt');
  const decPass = decryptBackupBuffer(encPass.archive, passphrase, {
    ciphertextSha256: encPass.ciphertextSha256,
    plaintextSha256: encPass.plaintextSha256,
  });
  assert.equal(decPass.plaintext.toString('utf8'), sampleSql.toString('utf8'));

  // 3. Wrong key rejected
  const wrongKey = crypto.randomBytes(32).toString('hex');
  assert.throws(() => decryptBackupBuffer(encHex.archive, wrongKey), /decryption failed/i);

  // 4. Tampered ciphertext bit rejected (GCM auth tag failure)
  const tamperedCipher = Buffer.from(encHex.archive);
  tamperedCipher[tamperedCipher.length - 1] ^= 0x01;
  assert.throws(() => decryptBackupBuffer(tamperedCipher, hexKey), /decryption failed/i);

  // 5. Tampered header byte (flags/AAD) rejected
  const tamperedHeader = Buffer.from(encHex.archive);
  tamperedHeader[9] ^= 0x01;
  assert.throws(() => decryptBackupBuffer(tamperedHeader, hexKey), /decryption failed/i);

  // 6. Manifest ciphertext SHA-256 mismatch caught before decryption
  assert.throws(
    () =>
      decryptBackupBuffer(encHex.archive, hexKey, {
        ciphertextSha256: '0'.repeat(64),
        plaintextSha256: encHex.plaintextSha256,
      }),
    /SHA-256 mismatch/i
  );

  // 7. Weak / placeholder keys rejected
  assert.throws(() => validateBackupKeyMaterial('short-key'), /at least 24 characters/i);
  assert.throws(() => validateBackupKeyMaterial('CHANGE_ME_THIS_IS_A_LONG_PLACEHOLDER_KEY'), /placeholder/i);
});

test('Phase 10 Retention & Storage: enforces 30-day policy, protects minKeepCount, prunes paired manifests & blocks path traversal', async () => {
  const now = new Date('2026-12-22T03:00:00.000Z');
  const dayMs = 24 * 60 * 60 * 1000;

  const recent1 = buildBackupArchiveFilename(new Date(now.getTime() - 1 * dayMs));
  const recent2 = buildBackupArchiveFilename(new Date(now.getTime() - 10 * dayMs));
  const old31 = buildBackupArchiveFilename(new Date(now.getTime() - 31 * dayMs));
  const old45 = buildBackupArchiveFilename(new Date(now.getTime() - 45 * dayMs));

  const plan = planBackupRetention(
    [recent1, recent2, old31, old45, 'tombstones-latest.enc', 'README.txt'],
    { now, retentionDays: MAX_ENCRYPTED_BACKUP_RETENTION_DAYS, minKeepCount: 2 }
  );
  assert.deepEqual(plan.keep, [recent1, recent2]);
  assert.deepEqual(plan.prune, [old31, old45]);
  assert.deepEqual(plan.ignored, ['tombstones-latest.enc', 'README.txt']);

  // Cannot exceed 30-day DATA_RETENTION_POLICY bound
  assert.throws(() => planBackupRetention([recent1], { now, retentionDays: 90 }), /DATA_RETENTION_POLICY/i);

  // Even if ALL backups are > 30 days old, minKeepCount protects the 2 most recent valid backups
  const stalePlan = planBackupRetention([old31, old45], { now, retentionDays: 30, minKeepCount: 2 });
  assert.deepEqual(stalePlan.keep, [old31, old45]);
  assert.deepEqual(stalePlan.prune, []);

  // Safe filesystem storage target + paired manifest deletion + path traversal rejection
  assert.throws(() => assertSafeArtifactFilename('../etc/passwd'), /Unsafe backup artifact filename/i);
  assert.throws(() => assertSafeArtifactFilename('sub/file.enc'), /Unsafe backup artifact filename/i);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'omran-bkp-ret-'));
  try {
    const target = new LocalDirectoryBackupTarget(tmpDir);
    for (const name of [recent1, recent2, old31]) {
      await target.writeArtifact(name, Buffer.from('cipher'));
      await target.writeArtifact(buildBackupManifestFilename(name), Buffer.from('{}'));
    }
    await target.writeArtifact('tombstones-latest.enc', Buffer.from('ledger'));

    const applied = await applyRetentionPruning(target, { now, retentionDays: 30, minKeepCount: 2 });
    assert.deepEqual(applied.prune, [old31]);

    const remaining = new Set(await target.listArtifacts());
    assert.equal(remaining.has(recent1), true);
    assert.equal(remaining.has(buildBackupManifestFilename(recent1)), true);
    assert.equal(remaining.has(recent2), true);
    assert.equal(remaining.has(old31), false);
    assert.equal(remaining.has(buildBackupManifestFilename(old31)), false);
    assert.equal(remaining.has('tombstones-latest.enc'), true);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('Phase 10 Alerts: dispatches SMTP & HTTPS webhook alerts while redacting DB URLs, keys, and hashes', async () => {
  const secretKey = 'a'.repeat(64);
  const rawError = `pg_dump failed for postgresql://omran_migrator:SuperSecret123@db.internal:5432/omran with PGPASSWORD=TopSecret BACKUP_ENCRYPTION_KEY=${secretKey} $argon2id$v=19$m=65536$abc`;
  const redacted = redactBackupErrorMessage(rawError);

  assert.equal(redacted.includes('SuperSecret123'), false);
  assert.equal(redacted.includes('TopSecret'), false);
  assert.equal(redacted.includes(secretKey), false);
  assert.equal(redacted.includes('$argon2id'), false);
  assert.equal(redacted.includes('[REDACTED]'), true);

  assert.equal(isAllowedAlertWebhookUrl('https://alerts.example.com/hook'), true);
  assert.equal(isAllowedAlertWebhookUrl('http://127.0.0.1:9000/hook'), true);
  assert.equal(isAllowedAlertWebhookUrl('http://evil.example.com/hook'), false);

  const mail = new InMemoryMailTransport();
  let capturedWebhookBody = '';
  const fakeFetch: typeof fetch = async (_url, init) => {
    capturedWebhookBody = String(init?.body ?? '');
    return new Response(JSON.stringify({ received: true }), { status: 200 });
  };

  const res = await dispatchBackupFailureAlert(
    {
      stage: 'pg_dump',
      errorCode: 'PG_DUMP_EXIT_1',
      messageRedacted: rawError,
      occurredAt: '2026-12-22T03:00:00.000Z',
      durationMs: 412,
    },
    {
      mail,
      alertEmailTo: 'ops@omran.test',
      webhookUrl: 'https://hooks.omran.test/backup-alert',
      fetchImpl: fakeFetch,
    }
  );

  assert.equal(res.emailSent, true);
  assert.equal(res.webhookSent, true);
  assert.equal(res.errors.length, 0);
  assert.equal(mail.sent.length, 1);
  assert.equal(mail.sent[0].text.includes('SuperSecret123'), false);
  assert.equal(capturedWebhookBody.includes('SuperSecret123'), false);
  assert.equal(capturedWebhookBody.includes('[REDACTED]'), true);
});

test('Phase 10 Anti-Resurrection Drill (Simulated B0 -> T1 Delete -> Restore B0): deleted account cannot be reactivated while active Persian data survives', () => {
  const backupKey = crypto.randomBytes(32).toString('hex');

  // T0: Backup B0 captures two accounts
  const activeUser = {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'active-student@omran.test',
    createdAt: '2026-12-01T10:00:00.000Z',
    persianNote: 'یادداشت سازه بتن و فولاد — محفوظ پس از بازیابی',
  };
  const deletedUser = {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'Deleted.Student@Omran.Test',
    createdAt: '2026-12-05T10:00:00.000Z',
    persianNote: 'این حساب در T1 حذف شده و نباید از بکاپ T0 زنده شود',
  };

  const b0Encrypted = encryptBackupBuffer(
    Buffer.from(JSON.stringify({ users: [activeUser, deletedUser] }), 'utf8'),
    backupKey
  );

  // T1: deletedUser permanently deletes account; off-host encrypted tombstone ledger records ONLY SHA-256 hashes
  const deletedAtT1 = '2026-12-20T12:00:00.000Z';
  const ledgerPack = serializeAndEncryptTombstoneLedger(
    [
      {
        userIdHashHex: sha256HexUtf8(deletedUser.id),
        emailHashHex: sha256HexUtf8(normalizeEmailForTombstone(deletedUser.email)),
        deletedAt: deletedAtT1,
      },
    ],
    backupKey
  );
  // Confirm zero plaintext email in encrypted ledger or manifest
  assert.equal(JSON.stringify(ledgerPack.manifest).includes('deleted.student'), false);
  assert.equal(ledgerPack.archive.toString('utf8').includes('deleted.student'), false);

  // T2: Disaster restore from older backup B0 + T1 Tombstone Ledger
  const restoredB0 = JSON.parse(
    decryptBackupBuffer(b0Encrypted.archive, backupKey, {
      ciphertextSha256: b0Encrypted.ciphertextSha256,
      plaintextSha256: b0Encrypted.plaintextSha256,
    }).plaintext.toString('utf8')
  ) as { users: Array<typeof activeUser> };

  const restoredLedger = decryptAndParseTombstoneLedger(
    ledgerPack.archive,
    backupKey,
    ledgerPack.manifest
  );

  const resurrectedIds = findResurrectedUserIds(restoredB0.users, restoredLedger.entries);
  assert.deepEqual(resurrectedIds, [deletedUser.id]);

  // Apply purge
  const survivingUsers = restoredB0.users.filter((u) => !resurrectedIds.includes(u.id));
  assert.equal(survivingUsers.length, 1);
  assert.equal(survivingUsers[0].id, activeUser.id);
  assert.equal(survivingUsers[0].persianNote, activeUser.persianNote);

  // Edge case: a brand-new re-registration with a new UUID AFTER deletedAtT1 is NOT falsely purged
  const freshPostDeleteAccount = {
    id: '33333333-3333-4333-8333-333333333333',
    email: 'deleted.student@omran.test',
    createdAt: '2026-12-21T08:00:00.000Z', // strictly AFTER deletedAtT1
  };
  assert.deepEqual(findResurrectedUserIds([freshPostDeleteAccount], restoredLedger.entries), []);
});

test('Phase 10 CLI URL parser handles standard PostgreSQL URLs and rejects invalid URLs', () => {
  const parsed = parsePostgresUrlForCli(
    'postgresql://omran_migrator:p%40ss@127.0.0.1:5433/omran_prod?sslmode=require'
  );
  assert.deepEqual(parsed, {
    host: '127.0.0.1',
    port: '5433',
    user: 'omran_migrator',
    password: 'p@ss',
    database: 'omran_prod',
    sslMode: 'require',
  });
  assert.throws(() => parsePostgresUrlForCli('mysql://root:pass@localhost/db'), /postgres/i);
  assert.throws(() => parsePostgresUrlForCli('postgresql://user:pass@localhost/'), /database name/i);
});
