'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import SocialLinks from './SocialLinks';
import { animateNebula } from '@/lib/nebula';

const views = {
  '/': 'home',
  '/about-me': 'about',
  '/my-projects': 'projects',
} as const;

function Sky() {
  const plane = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const source = useRef<HTMLImageElement>(null);
  useEffect(() => animateNebula(layer.current!, plane.current!, source.current!), []);

  return (
    <div className="sky" aria-hidden="true">
      <div ref={plane} className="sky-plane">
        <Image ref={source} src="/nebula.jpg" alt="" width={478} height={641} priority unoptimized />
      </div>
      <canvas ref={layer} />
    </div>
  );
}

function Arrow() {
  return (
    <svg className="horizon-arrow" aria-hidden="true" width="33" height="14" viewBox="0 0 33 14" stroke="currentColor" fill="none">
      <path d="M1 7h30M25 1l6 6-6 6" />
    </svg>
  );
}

// Keep the same sky mounted across navigations, including browser back/forward.
export default function Horizon({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const view = views[path as keyof typeof views];
  if (!view) return children;

  const about = view === 'about';
  const projects = view === 'projects';
  return (
    <div className="horizon" data-view={view}>
      <Sky />
      <header className="horizon-header">
        <SocialLinks />
        <Link href="/" className="signature" aria-label="Shayan Sharvini, home">
          Shayan Sharvini
        </Link>
      </header>
      {children}
      <nav className="horizon-nav" aria-label="Portfolio">
        <Link href={about ? '/' : '/about-me'}>
          <Arrow />{about ? 'Home' : 'About Me'}
        </Link>
        <svg className="spark" aria-hidden="true" viewBox="-15 -15 30 30" fill="currentColor">
          <path d="M0-15C1-2 1-2 14 0 1 1 1 2 0 15-1 2-1 1-14 0-1-2-1-2 0-15Z" />
        </svg>
        <Link href={projects ? '/' : '/my-projects'}>
          {projects ? 'Home' : 'My Projects'}<Arrow />
        </Link>
      </nav>
    </div>
  );
}
