import { z } from 'zod';

const booleanStringWithDefault = (defaultValue: boolean) =>
  z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return defaultValue;
      if (typeof val === 'boolean') return val;
      const normalized = val.trim().toLowerCase();
      if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
      if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
      return defaultValue;
    });

const positiveInt = (fallback: number, min: number, max: number) =>
  z
    .union([z.number(), z.string()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return fallback;
      const n = typeof val === 'number' ? val : Number.parseInt(val, 10);
      return n;
    })
    .refine((n) => Number.isInteger(n) && n >= min && n <= max, {
      message: `Must be an integer between ${min} and ${max}`,
    });

const BackendEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    APP_URL: z.string().url().default('http://localhost:3000'),
    AUTH_ENABLED: booleanStringWithDefault(false),
    STORAGE_MODE: z.enum(['postgres', 'local_file']).default('postgres'),
    LOCAL_DATA_DIR: z.string().trim().min(1).max(200).default('.omran-local-data'),
    REQUIRE_EMAIL_VERIFICATION: booleanStringWithDefault(true),
    DATABASE_URL: z.string().trim().optional(),
    DATABASE_MIGRATOR_URL: z.string().trim().optional(),
    DATABASE_SSL: z.enum(['disable', 'prefer', 'require']).default('disable'),
    DATABASE_POOL_MAX: positiveInt(10, 1, 50),
    DATABASE_POOL_IDLE_TIMEOUT_MS: positiveInt(30_000, 1_000, 300_000),
    DATABASE_CONNECT_TIMEOUT_MS: positiveInt(5_000, 500, 30_000),
    DATABASE_STATEMENT_TIMEOUT_MS: positiveInt(10_000, 500, 60_000),
    TRUST_PROXY: booleanStringWithDefault(false),
    SMTP_HOST: z.string().trim().default('127.0.0.1'),
    SMTP_PORT: positiveInt(1025, 1, 65535),
    SMTP_SECURE: booleanStringWithDefault(false),
    SMTP_FROM: z.string().trim().default('no-reply@daneshkade-omran.local'),
    SMTP_USER: z.string().trim().optional(),
    SMTP_PASS: z.string().optional(),
  })
  .superRefine((cfg, ctx) => {
    const isPostgresUrl = (value: string) => /^postgres(?:ql)?:\/\/.+/i.test(value);

    if (cfg.DATABASE_URL && !isPostgresUrl(cfg.DATABASE_URL)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL must be a valid postgresql:// or postgres:// connection URL',
      });
    }
    if (cfg.DATABASE_MIGRATOR_URL && !isPostgresUrl(cfg.DATABASE_MIGRATOR_URL)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_MIGRATOR_URL'],
        message: 'DATABASE_MIGRATOR_URL must be a valid postgresql:// or postgres:// connection URL',
      });
    }
    if (cfg.AUTH_ENABLED && cfg.STORAGE_MODE === 'postgres' && !cfg.DATABASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL is required when AUTH_ENABLED=true',
      });
    }
    if (cfg.NODE_ENV === 'production' && cfg.AUTH_ENABLED && cfg.DATABASE_URL) {
      const lower = cfg.DATABASE_URL.toLowerCase();
      if (lower.includes('change_me') || lower.includes('dev_password')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DATABASE_URL'],
          message: 'Production DATABASE_URL must not use placeholder credentials',
        });
      }
    }
  });

export type BackendConfig = z.infer<typeof BackendEnvSchema>;

export function loadBackendConfig(
  rawEnv: Record<string, string | boolean | number | undefined> = process.env
): BackendConfig {
  const normalized: Record<string, unknown> = {
    NODE_ENV: rawEnv.NODE_ENV || undefined,
    APP_URL: rawEnv.APP_URL || undefined,
    AUTH_ENABLED: rawEnv.AUTH_ENABLED,
    STORAGE_MODE: rawEnv.STORAGE_MODE || undefined,
    LOCAL_DATA_DIR: rawEnv.LOCAL_DATA_DIR || undefined,
    REQUIRE_EMAIL_VERIFICATION: rawEnv.REQUIRE_EMAIL_VERIFICATION,
    DATABASE_URL: rawEnv.DATABASE_URL || undefined,
    DATABASE_MIGRATOR_URL: rawEnv.DATABASE_MIGRATOR_URL || undefined,
    DATABASE_SSL: rawEnv.DATABASE_SSL || undefined,
    DATABASE_POOL_MAX: rawEnv.DATABASE_POOL_MAX,
    DATABASE_POOL_IDLE_TIMEOUT_MS: rawEnv.DATABASE_POOL_IDLE_TIMEOUT_MS,
    DATABASE_CONNECT_TIMEOUT_MS: rawEnv.DATABASE_CONNECT_TIMEOUT_MS,
    DATABASE_STATEMENT_TIMEOUT_MS: rawEnv.DATABASE_STATEMENT_TIMEOUT_MS,
    TRUST_PROXY: rawEnv.TRUST_PROXY,
    SMTP_HOST: rawEnv.SMTP_HOST || undefined,
    SMTP_PORT: rawEnv.SMTP_PORT,
    SMTP_SECURE: rawEnv.SMTP_SECURE,
    SMTP_FROM: rawEnv.SMTP_FROM || undefined,
    SMTP_USER: rawEnv.SMTP_USER || undefined,
    SMTP_PASS: rawEnv.SMTP_PASS || undefined,
  };
  return BackendEnvSchema.parse(normalized);
}

export function redactConfigForLog(cfg: BackendConfig): Record<string, unknown> {
  return {
    nodeEnv: cfg.NODE_ENV,
    appUrl: cfg.APP_URL,
    authEnabled: cfg.AUTH_ENABLED,
    storageMode: cfg.STORAGE_MODE,
    requireEmailVerification: cfg.REQUIRE_EMAIL_VERIFICATION,
    databaseConfigured: Boolean(cfg.DATABASE_URL),
    migratorConfigured: Boolean(cfg.DATABASE_MIGRATOR_URL),
    databaseSsl: cfg.DATABASE_SSL,
    poolMax: cfg.DATABASE_POOL_MAX,
    trustProxy: cfg.TRUST_PROXY,
    smtpHost: cfg.SMTP_HOST,
    smtpPort: cfg.SMTP_PORT,
    smtpSecure: cfg.SMTP_SECURE,
    smtpAuthConfigured: Boolean(cfg.SMTP_USER),
  };
}
