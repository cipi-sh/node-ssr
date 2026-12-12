import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';

import { PostBody } from '@/components/post-body';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { excerptOf, formatDate, readingTime } from '@/lib/content';
import { publishedPost } from '@/lib/db';

export async function generateMetadata({ params }: PageProps<'/posts/[slug]'>): Promise<Metadata> {
    await connection();

    const post = await publishedPost((await params).slug);

    return post ? { title: post.title, description: excerptOf(post) } : { title: 'Not found' };
}

export default function PostPage({ params }: PageProps<'/posts/[slug]'>) {
    return (
        <article className="mx-auto flex max-w-2xl flex-col gap-8">
            <div>
                <Button variant="ghost" size="sm" className="-ml-3" asChild>
                    <Link href="/">
                        <ArrowLeft />
                        All posts
                    </Link>
                </Button>
            </div>
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted/40" />}>
                <Post params={params} />
            </Suspense>
        </article>
    );
}

async function Post({ params }: { params: PageProps<'/posts/[slug]'>['params'] }) {
    await connection();

    const post = await publishedPost((await params).slug);

    if (!post) {
        notFound();
    }

    return (
        <>
            <header className="flex flex-col gap-4">
                <p className="text-sm text-muted-foreground">
                    <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                    <span aria-hidden="true"> · </span>
                    {readingTime(post.body)}
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
                {post.excerpt ? <p className="text-lg text-muted-foreground">{post.excerpt}</p> : null}
            </header>

            <Separator />

            <PostBody body={post.body} />
        </>
    );
}
