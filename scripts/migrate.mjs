// Creates the posts table. Safe to run at every deploy: it only adds what is missing.
import { connect } from './db.mjs';

const db = await connect();

await db.query(`
    CREATE TABLE IF NOT EXISTS posts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL,
        excerpt VARCHAR(300) NULL,
        body TEXT NOT NULL,
        published_at TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP NULL DEFAULT NULL,
        updated_at TIMESTAMP NULL DEFAULT NULL,
        UNIQUE KEY posts_slug_unique (slug),
        KEY posts_published_at_index (published_at)
    ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
`);

await db.end();

console.log('Migrated: posts');
