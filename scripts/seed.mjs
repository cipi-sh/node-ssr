// Seeds the blog: the demo posts every edition shares, and fake news on request.
//
//   npm run db:seed                 the demo posts of data/posts.json (run it again to restore them)
//   npm run db:seed -- --fake=24    the demo posts and 24 fake news posts made with Faker
//   npm run db:seed -- --fresh      empty the table first
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { faker } from '@faker-js/faker';

import { connect } from './db.mjs';

const { values } = parseArgs({
    options: {
        fake: { type: 'string', default: '0' },
        fresh: { type: 'boolean', default: false },
    },
});

const fakeCount = Number.parseInt(values.fake, 10);

if (!Number.isInteger(fakeCount) || fakeCount < 0 || fakeCount > 1000) {
    console.error('--fake takes a number between 0 and 1000');
    process.exit(1);
}

const db = await connect();

if (values.fresh) {
    await db.query('DELETE FROM posts');
    console.log('Emptied: posts');
}

const now = Date.now();
const day = 24 * 60 * 60 * 1000;
const demo = JSON.parse(await readFile(new URL('../data/posts.json', import.meta.url), 'utf8'));

for (const post of demo) {
    await upsert({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        body: post.body,
        published_at: post.published ? new Date(now - post.days_ago * day) : null,
    });
}

console.log(`Seeded: ${demo.length} demo posts`);

for (let i = 0; i < fakeCount; i++) {
    const title = faker.helpers.arrayElement([
        () => `${faker.company.catchPhrase()}`,
        () => `How ${faker.company.name()} ships on ${faker.date.weekday()}s`,
        () => `${faker.hacker.ingverb()} the ${faker.hacker.adjective()} ${faker.hacker.noun()}`,
    ])();
    const headline = title.charAt(0).toUpperCase() + title.slice(1);

    await upsert({
        title: headline,
        slug: `${faker.helpers.slugify(headline).toLowerCase().slice(0, 80)}-${faker.string.alphanumeric(6).toLowerCase()}`,
        excerpt: faker.lorem.sentences(2),
        body: [
            faker.lorem.paragraph(5),
            `## ${faker.hacker.phrase().replace(/[.!]$/, '')}`,
            faker.lorem.paragraph(4),
            faker.lorem.paragraph(6),
        ].join('\n\n'),
        published_at: faker.date.recent({ days: 90 }),
    });
}

if (fakeCount > 0) {
    console.log(`Seeded: ${fakeCount} fake news posts`);
}

await db.end();

async function upsert(post) {
    await db.execute(
        `INSERT INTO posts (title, slug, excerpt, body, published_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE
             title = VALUES(title), excerpt = VALUES(excerpt), body = VALUES(body),
             published_at = VALUES(published_at), updated_at = UTC_TIMESTAMP()`,
        [post.title, post.slug, post.excerpt, post.body, post.published_at],
    );
}
