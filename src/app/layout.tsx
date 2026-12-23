import '@/styles/globals.css';
import '@/styles/horizon.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import Horizon from '@/components/Horizon';
import { SITE_ORIGIN } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-CA">
      <body className={inter.className}>
        <Horizon>{children}</Horizon>
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  );
}
