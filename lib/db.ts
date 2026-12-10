import 'server-only';

import mysql from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2/promise';

export interface Post {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    published_at: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export interface Page<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface PostRow extends RowDataPacket {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    published_at: Date | null;
    created_at: Date | null;
    updated_at: Date | null;
}

const globalForPool = globalThis as unknown as { blogPool?: mysql.Pool };

function pool(): mysql.Pool {
    if (!globalForPool.blogPool) {
        const url = process.env.DATABASE_URL;

        if (!url) {
            throw new Error('DATABASE_URL is not set: add it to .env (sudo cipi app env <app> on the server).');
        }

        globalForPool.blogPool = mysql.createPool({
            uri: url.replace(/^mariadb:/, 'mysql:'),
            timezone: 'Z',
            connectionLimit: 5,
        });
    }

    return globalForPool.blogPool;
}

export async function publishedPosts(page: number, perPage = 9): Promise<Page<Post>> {
    const [[{ total }]] = await pool().query<(RowDataPacket & { total: number })[]>(
        'SELECT COUNT(*) AS total FROM posts WHERE published_at IS NOT NULL',
    );
    const lastPage = Math.max(1, Math.ceil(Number(total) / perPage));
    const current = Math.min(Math.max(1, page), lastPage);

    const [rows] = await pool().query<PostRow[]>(
        `SELECT * FROM posts WHERE published_at IS NOT NULL
         ORDER BY published_at DESC, id DESC LIMIT ? OFFSET ?`,
        [perPage, (current - 1) * perPage],
    );

    return {
        data: rows.map(serialize),
        current_page: current,
        last_page: lastPage,
        per_page: perPage,
        total: Number(total),
    };
}

export async function publishedPost(slug: string): Promise<Post | null> {
    const [rows] = await pool().query<PostRow[]>(
        'SELECT * FROM posts WHERE slug = ? AND published_at IS NOT NULL LIMIT 1',
        [slug],
    );

    return rows[0] ? serialize(rows[0]) : null;
}

export async function ping(): Promise<void> {
    await pool().query('SELECT 1');
}

function serialize(row: PostRow): Post {
    return {
        id: Number(row.id),
        title: row.title,
        slug: row.slug,
        excerpt: row.excerpt,
        body: row.body,
        published_at: row.published_at?.toISOString() ?? null,
        created_at: row.created_at?.toISOString() ?? null,
        updated_at: row.updated_at?.toISOString() ?? null,
    };
}
