import nextPackage from 'next/package.json';
import { version as reactVersion } from 'react';

export const stack = {
    name: 'Next.js SSR',
    tagline:
        'This edition is a Next.js app rendered on the server at every request, run by Cipi as a Node process with blue/green deploys. Its posts come from a seeder: there is no admin area.',
    repository: 'https://github.com/cipi-sh/node-ssr',
    details: [
        { label: 'Framework', value: `Next.js ${nextPackage.version}` },
        { label: 'Runtime', value: `Node.js ${process.version.replace(/^v/, '')}` },
        { label: 'UI', value: `React ${reactVersion.split('-')[0]}` },
        { label: 'Database', value: 'MariaDB' },
    ],
};
