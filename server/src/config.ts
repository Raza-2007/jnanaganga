import 'dotenv/config';

const env = process.env;

export const config = {
  nodeEnv: env.NODE_ENV ?? 'development',
  isProd: env.NODE_ENV === 'production',
  port: Number(env.PORT ?? 4000),
  clientOrigin: env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  databaseUrl: env.DATABASE_URL ?? '',
  supabaseUrl: env.SUPABASE_URL ?? '',
  supabaseKey: env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  bucket: env.SUPABASE_STORAGE_BUCKET ?? 'resources',
  // "local" forces disk storage even if Supabase keys exist
  storageDriver: (env.STORAGE_DRIVER ?? 'auto') as 'auto' | 'supabase' | 'local',
  accessSecret: env.JWT_ACCESS_SECRET ?? 'dev-access-secret-change-me',
  refreshSecret: env.JWT_REFRESH_SECRET ?? 'dev-refresh-secret-change-me',
  accessTtl: env.ACCESS_TOKEN_TTL ?? '15m',
  refreshTtlDays: Number(env.REFRESH_TOKEN_TTL_DAYS ?? 14),
  maxUploadBytes: Number(env.MAX_UPLOAD_MB ?? 25) * 1024 * 1024,
  maxImageBytes: 3 * 1024 * 1024,
};

export function assertDatabaseUrl(): void {
  if (!/^postgres(ql)?:\/\//.test(config.databaseUrl)) {
    throw new Error(
      'DATABASE_URL must be a Postgres connection string (postgresql://...). ' +
        'In Supabase: Project Settings > Database > Connection string > URI. ' +
        'Current value does not start with postgresql://',
    );
  }
}
