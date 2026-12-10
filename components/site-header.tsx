import Link from 'next/link';

import { Logo } from '@/components/logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { stack } from '@/lib/stack';

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
                <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
                    <Logo className="size-5" />
                    <span>Cipi Blog</span>
                </Link>
                <Badge variant="secondary" className="hidden sm:inline-flex">
                    {stack.name}
                </Badge>
                <nav className="ml-auto flex items-center gap-1">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/">Blog</Link>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                        <a href={stack.repository} target="_blank" rel="noreferrer">
                            Source
                        </a>
                    </Button>
                </nav>
            </div>
        </header>
    );
}
