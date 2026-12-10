import { connection } from 'next/server';

import { ping } from '@/lib/db';

// The health route: Cipi starts a new release on the idle slot and moves Nginx to it only once this answers 200...
export async function GET() {
    await connection();

    try {
        await ping();
    } catch {
        return Response.json({ status: 'database unreachable' }, { status: 503 });
    }

    return Response.json({ status: 'ok' });
}
