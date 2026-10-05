'use client';

import StarFieldBackground from '@/components/StarFieldBackground';
import Logo from '@/components/Logo';
import SolarSystem from '@/components/SolarSystem';
import SocialLinks from '@/components/SocialLinks';

export default function HomePage() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black">
      <StarFieldBackground />
      <SocialLinks />
      
      {/* Logo at the top - moved higher up */}
      <div className="absolute top-2 w-full flex justify-center z-20">
        <Logo title="Shayan Sharvini" />
      </div>
      
      {/* Solar System in the center - responsive sizing */}
      <div className="absolute inset-0 pt-16 pb-10 flex items-center justify-center">
        <div className="w-full h-full max-w-[90vmin] max-h-[90vmin]">
          <SolarSystem />
        </div>
      </div>
    </main>
  );
} 