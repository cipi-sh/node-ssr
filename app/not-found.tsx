import Link from 'next/link';

import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center gap-6 py-20 text-center">
            <Logo className="size-8" />
            <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-muted-foreground">Error 404</p>
                <h1 className="text-2xl font-semibold tracking-tight">Not Found</h1>
            </div>
            <Button variant="outline" asChild>
                <Link href="/">Back to the blog</Link>
            </Button>
        </div>
    );
}
