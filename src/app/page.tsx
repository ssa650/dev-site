import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import StarFieldBackground from '@/components/StarFieldBackground';
import Logo from '@/components/Logo';
import SolarSystem from '@/components/SolarSystem';
import SocialLinks from '@/components/SocialLinks';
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
    <main className="relative w-screen h-screen overflow-hidden bg-black max-md:h-dvh pointer-coarse:h-dvh">
      <JsonLd data={homepageStructuredData} />
      <StarFieldBackground />
      <SocialLinks />
      
      {/* Logo at the top - moved higher up */}
      <div className="absolute top-2 w-full flex justify-center z-20">
        <Logo title="Shayan Sharvini" />
      </div>
      
      {/* Solar System in the center - responsive sizing */}
      <div className="absolute inset-0 pt-16 pb-10 flex items-center justify-center max-md:pb-16 pointer-coarse:pb-16">
        <div className="w-full h-full max-w-[90vmin] max-h-[90vmin]">
          <SolarSystem />
        </div>
      </div>
    </main>
  );
}
