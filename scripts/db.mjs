import mysql from 'mysql2/promise';

// The same .env the server reads: ~/shared/.env, linked into every release by Cipi...
try {
    process.loadEnvFile('.env');
} catch {
    // No .env file: DATABASE_URL comes from the environment.
}

export function databaseUrl() {
    const url = process.env.DATABASE_URL;

    if (!url) {
        console.error('DATABASE_URL is not set. Add it to .env, e.g. mysql://blog:secret@127.0.0.1:3306/blog');
        process.exit(1);
    }

    return url.replace(/^mariadb:/, 'mysql:');
}

export async function connect() {
    return mysql.createConnection({ uri: databaseUrl(), timezone: 'Z', multipleStatements: false });
}
