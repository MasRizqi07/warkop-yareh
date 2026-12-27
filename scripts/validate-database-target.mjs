const environment = process.argv[2];

if (!['integration', 'staging', 'production'].includes(environment)) {
  throw new Error(
    'Usage: node scripts/validate-database-target.mjs <integration|staging|production>'
  );
}

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) throw new Error('DATABASE_URL is required');

let databaseUrl;
try {
  databaseUrl = new URL(rawUrl);
} catch {
  throw new Error('DATABASE_URL is not a valid URL');
}

if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
  throw new Error('DATABASE_URL must use PostgreSQL');
}

if (!databaseUrl.username || !databaseUrl.hostname) {
  throw new Error('DATABASE_URL must include a username and hostname');
}

const databaseName = databaseUrl.pathname.slice(1);
if (!databaseName) throw new Error('DATABASE_URL must select a database');
if (databaseUrl.hash || [...databaseUrl.searchParams.keys()].some((key) =>
  !['sslmode', 'schema', 'connection_limit', 'pool_timeout', 'connect_timeout', 'pgbouncer'].includes(key)
)) {
  throw new Error('Unapproved database URL parameters');
}

const localHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);
const disposableNames = new Set([
  'postgres',
  'template0',
  'template1',
  'test',
  'warkop_audit',
]);

if (environment !== 'integration') {
  if (environment === 'production' && process.env.PRODUCTION_MIGRATION_ENABLED !== 'true') {
    throw new Error('Production migration window is closed');
  }
  if (localHosts.has(databaseUrl.hostname.toLowerCase())) {
    throw new Error('Remote migration cannot target a local database host');
  }
  if (disposableNames.has(databaseName.toLowerCase())) {
    throw new Error(
      'Remote migration cannot target a default or disposable database'
    );
  }
  if (process.env.EXPECTED_DATABASE_HOST !== databaseUrl.hostname ||
      process.env.EXPECTED_DATABASE_NAME !== databaseUrl.pathname.slice(1)) {
    throw new Error('Database host or name does not match the approved environment');
  }
} else if (databaseName !== 'warkop_audit' || !localHosts.has(databaseUrl.hostname)) {
  throw new Error(
    'Integration gates must target the disposable warkop_audit database'
  );
}

console.log(`${environment} database target validation passed`);
