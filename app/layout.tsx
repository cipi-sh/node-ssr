import type { Metadata } from 'next';

import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

import './globals.css';

export const metadata: Metadata = {
    title: {
        default: 'Cipi Blog',
        template: '%s · Cipi Blog',
    },
    description: 'A demo blog rendered on the server by Next.js and deployed with Cipi.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link rel="stylesheet" href="https://fonts.bunny.net/css?family=inter:400,500,600" />
            </head>
            <body>
                <div className="flex min-h-svh flex-col">
                    <SiteHeader />
                    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</main>
                    <SiteFooter />
                </div>
            </body>
        </html>
    );
}
