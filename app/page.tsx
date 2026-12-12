import { Newspaper } from 'lucide-react';
import { connection } from 'next/server';
import { Suspense } from 'react';

import { Pagination } from '@/components/pagination';
import { PostCard } from '@/components/post-card';
import { Badge } from '@/components/ui/badge';
import { publishedPosts } from '@/lib/db';
import { stack } from '@/lib/stack';

export default function Home({ searchParams }: PageProps<'/'>) {
    return (
        <>
            <section className="mb-10 flex flex-col items-start gap-4">
                <Badge variant="outline">{stack.name}</Badge>
                <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                    Notes on shipping apps to your own server
                </h1>
                <p className="max-w-2xl text-muted-foreground">{stack.tagline}</p>
            </section>

            <Suspense fallback={<PostsSkeleton />}>
                <Posts searchParams={searchParams} />
            </Suspense>
        </>
    );
}

async function Posts({ searchParams }: { searchParams: PageProps<'/'>['searchParams'] }) {
    await connection();

    const { page } = await searchParams;
    const posts = await publishedPosts(Number.parseInt(String(page ?? '1'), 10) || 1);

    if (posts.data.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-12 text-center">
                <Newspaper className="size-8 text-muted-foreground" />
                <p className="font-medium">No posts yet</p>
                <p className="text-sm text-muted-foreground">
                    Run the seeder: <code className="font-mono">npm run db:seed</code>
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.data.map((post) => (
                    <PostCard key={post.id} post={post} />
                ))}
            </div>
            <Pagination page={posts} />
        </div>
    );
}

function PostsSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-56 animate-pulse rounded-xl border bg-muted/40" />
            ))}
        </div>
    );
}
