import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { pageMetadata } from '@/lib/seo';
import { homepageStructuredData } from '@/lib/structured-data';

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...pageMetadata('/'),
  verification: {
    google: googleVerification || undefined,
    other: bingVerification ? { 'msvalidate.01': bingVerification } : undefined,
  },
};

export default function HomePage() {
  return (
    <main>
      <JsonLd data={homepageStructuredData} />
      <h1 className="sr-only">Shayan Sharvini</h1>
    </main>
  );
}
