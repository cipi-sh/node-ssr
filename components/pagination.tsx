import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import type { Page } from '@/lib/db';

export function Pagination<T>({ page }: { page: Page<T> }) {
    if (page.last_page <= 1) {
        return null;
    }

    const href = (n: number) => (n === 1 ? '/' : `/?page=${n}`);
    const numbers = Array.from({ length: page.last_page }, (_, index) => index + 1).filter(
        (n) => n <= 2 || n > page.last_page - 2 || Math.abs(n - page.current_page) <= 3,
    );

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
            <PageButton href={page.current_page > 1 ? href(page.current_page - 1) : null} label="Previous">
                <ChevronLeft />
                <span className="hidden sm:inline">Previous</span>
            </PageButton>
            {numbers.map((n, index) => (
                <span key={n} className="flex items-center gap-1">
                    {index > 0 && n - numbers[index - 1] > 1 ? (
                        <span className="px-2 text-sm text-muted-foreground">…</span>
                    ) : null}
                    <Button variant={n === page.current_page ? 'outline' : 'ghost'} size="icon" asChild>
                        <Link href={href(n)} aria-current={n === page.current_page ? 'page' : undefined}>
                            {n}
                        </Link>
                    </Button>
                </span>
            ))}
            <PageButton
                href={page.current_page < page.last_page ? href(page.current_page + 1) : null}
                label="Next"
            >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight />
            </PageButton>
        </nav>
    );
}

function PageButton({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
    if (!href) {
        return (
            <Button variant="ghost" size="sm" disabled aria-label={label}>
                {children}
            </Button>
        );
    }

    return (
        <Button variant="ghost" size="sm" asChild>
            <Link href={href} aria-label={label}>
                {children}
            </Link>
        </Button>
    );
}
