import assert from 'node:assert/strict';
import test from 'node:test';
import { loadBackendConfig } from './env.ts';
import { resolveServerBackendEnv } from './server_env.ts';

test('resolveServerBackendEnv: enables zero-config local_file accounts in Cloud Run production and passes BackendEnvSchema', () => {
  const { env, notices } = resolveServerBackendEnv(
    {
      NODE_ENV: 'production',
      K_SERVICE: 'ais-pre-omran-demo',
    },
    {
      isProdEnv: true,
      cwd: '/app/applet',
      ensureDirWritable: () => true,
    }
  );

  assert.equal(env.AUTH_ENABLED, 'true');
  assert.equal(env.STORAGE_MODE, 'local_file');
  assert.equal(env.REQUIRE_EMAIL_VERIFICATION, 'false');
  assert.equal(env.ALLOW_UNVERIFIED_LOCAL_FILE, 'true');
  assert.equal(env.TRUST_PROXY, 'true');
  assert.equal(env.APP_URL, 'https://ais-pre-omran-demo.run.app');
  assert.equal(notices.length, 1);

  const cfg = loadBackendConfig(env);
  assert.equal(cfg.AUTH_ENABLED, true);
  assert.equal(cfg.STORAGE_MODE, 'local_file');
  assert.equal(cfg.TRUST_PROXY, true);
});

test('resolveServerBackendEnv: standalone production without K_SERVICE enables local_file without trusting proxy headers', () => {
  const { env } = resolveServerBackendEnv(
    {
      NODE_ENV: 'production',
    },
    {
      isProdEnv: true,
      cwd: '/app/applet',
      ensureDirWritable: () => true,
    }
  );

  assert.equal(env.AUTH_ENABLED, 'true');
  assert.equal(env.STORAGE_MODE, 'local_file');
  assert.equal(env.TRUST_PROXY, undefined);

  const cfg = loadBackendConfig(env);
  assert.equal(cfg.AUTH_ENABLED, true);
  assert.equal(cfg.TRUST_PROXY, false);
});

test('resolveServerBackendEnv: honors explicit AUTH_ENABLED=false guest-only override in production and dev', () => {
  const prod = resolveServerBackendEnv(
    { NODE_ENV: 'production', AUTH_ENABLED: 'false', K_SERVICE: 'ais-pre-omran' },
    { isProdEnv: true, ensureDirWritable: () => true }
  );
  assert.equal(prod.env.AUTH_ENABLED, 'false');
  assert.equal(loadBackendConfig(prod.env).AUTH_ENABLED, false);

  const dev = resolveServerBackendEnv(
    { NODE_ENV: 'development', AUTH_ENABLED: 'false' },
    { isProdEnv: false, ensureDirWritable: () => true }
  );
  assert.equal(dev.env.AUTH_ENABLED, 'false');
  assert.equal(loadBackendConfig(dev.env).AUTH_ENABLED, false);
});

test('resolveServerBackendEnv: enables PostgreSQL accounts automatically when DATABASE_URL is configured', () => {
  const { env } = resolveServerBackendEnv(
    {
      NODE_ENV: 'production',
      APP_URL: 'https://daneshgahe-omran.ir',
      DATABASE_URL: 'postgresql://omran_app:RealSecret#2026@db.example.ir:5432/omran',
      DATABASE_SSL: 'require',
    },
    { isProdEnv: true, ensureDirWritable: () => true }
  );

  const cfg = loadBackendConfig(env);
  assert.equal(cfg.AUTH_ENABLED, true);
  assert.equal(cfg.STORAGE_MODE, 'postgres');
  assert.equal(cfg.REQUIRE_EMAIL_VERIFICATION, true);
});

test('resolveServerBackendEnv: keeps email verification enabled when SMTP_HOST is configured in production local_file mode', () => {
  const { env } = resolveServerBackendEnv(
    {
      NODE_ENV: 'production',
      APP_URL: 'https://daneshgahe-omran.ir',
      SMTP_HOST: 'smtp.example.ir',
    },
    { isProdEnv: true, ensureDirWritable: () => true }
  );

  const cfg = loadBackendConfig(env);
  assert.equal(cfg.AUTH_ENABLED, true);
  assert.equal(cfg.STORAGE_MODE, 'local_file');
  assert.equal(cfg.REQUIRE_EMAIL_VERIFICATION, true);
  assert.equal(cfg.ALLOW_UNVERIFIED_LOCAL_FILE, false);
});

test('resolveServerBackendEnv: falls back to tmpdir when workspace data directory is read-only', () => {
  const { env, notices } = resolveServerBackendEnv(
    { NODE_ENV: 'production', K_SERVICE: 'omran-web' },
    {
      isProdEnv: true,
      cwd: '/readonly/app',
      tmpDir: '/tmp',
      ensureDirWritable: () => false,
    }
  );

  assert.equal(env.LOCAL_DATA_DIR, '/tmp/omran-local-data');
  assert.ok(notices.some((msg) => /temporary local_file/i.test(msg)));
});

test('resolveServerBackendEnv: treats empty-string env vars as unset (container/Cloud Run default placeholders)', () => {
  const { env } = resolveServerBackendEnv(
    {
      NODE_ENV: 'production',
      K_SERVICE: 'ais-pre-empty-vars',
      AUTH_ENABLED: '',
      DATABASE_URL: '',
      APP_URL: '   ',
      TRUST_PROXY: '',
    },
    { isProdEnv: true, ensureDirWritable: () => true }
  );

  const cfg = loadBackendConfig(env);
  assert.equal(cfg.AUTH_ENABLED, true);
  assert.equal(cfg.STORAGE_MODE, 'local_file');
  assert.equal(cfg.TRUST_PROXY, true);
  assert.equal(cfg.APP_URL, 'https://ais-pre-empty-vars.run.app');
});
