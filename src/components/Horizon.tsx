'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { preload } from 'react-dom';
import SocialLinks from './SocialLinks';
import { animateNebula, flightDuration, nebulaSource } from '@/lib/nebula';
import { animateStar } from '@/lib/starlight';
import { arrival, nextStar, starPoints, type Destination, type StarName } from '@/lib/star-points';

const views = {
  '/': 'home',
  '/about-me': 'about',
  '/my-projects': 'projects',
} as const;

type Stop = { view: Destination; id: StarName };

function Sky({ launch }: { launch: RefObject<number | null> }) {
  preload(nebulaSource, { as: 'image', fetchPriority: 'high' });
  const plane = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  useEffect(() => animateNebula(layer.current!, plane.current!, launch), [launch]);

  return (
    <div className="sky" aria-hidden="true">
      <div ref={plane} className="sky-plane" />
      <canvas ref={layer} />
    </div>
  );
}

function StarPoint({ stop, leaving }: { stop: Stop; leaving: boolean }) {
  const layer = useRef<HTMLCanvasElement>(null);
  const { id, view } = stop;
  useEffect(() => animateStar(layer.current!, id), [id]);
  const { light } = starPoints[id];
  return (
    <div className="star-point" aria-hidden="true" data-side={view} data-leaving={leaving || undefined}>
      <canvas ref={layer} />
      <div className="star-name">
        <span style={{ color: light }}>✦</span> {id}
      </div>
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
  const router = useRouter();
  const view = views[path as keyof typeof views];
  const launch = useRef<number | null>(null);
  const pending = useRef<Stop | null>(null);
  const [current, setCurrent] = useState<Stop | null>(null);
  const [flight, setFlight] = useState<Stop | null>(null);

  useLayoutEffect(() => {
    const selected = pending.current;
    pending.current = null;
    launch.current = null;
    setFlight(null);
    if (view === 'about' || view === 'projects') {
      const id = arrival(view, selected?.view === view ? selected.id : undefined);
      setCurrent({ view, id });
    } else setCurrent(null);
  }, [view]);

  useEffect(() => {
    if (!flight || launch.current === null) return;
    const href = flight.view === 'about' ? '/about-me' : '/my-projects';
    router.prefetch(href);
    const timer = window.setTimeout(() => {
      if (pending.current === flight) router.push(href);
    }, Math.max(0, launch.current + flightDuration - performance.now()));
    const cancel = () => {
      clearTimeout(timer);
      pending.current = null;
      launch.current = null;
      setFlight(null);
    };
    window.addEventListener('popstate', cancel);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('popstate', cancel);
    };
  }, [flight, router]);

  if (!view) return children;

  // Next calls onNavigate only for normal in-tab navigation. Modified clicks,
  // deep links and history navigation continue to use the real route URLs.
  const depart = (target: Destination) => (event: { preventDefault: () => void }) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (pending.current) return;
    launch.current = performance.now();
    pending.current = { view: target, id: nextStar(current?.id) };
    setFlight(pending.current);
  };
  const about = view === 'about';
  const projects = view === 'projects';
  const stops = [current, flight].filter((stop): stop is Stop => !!stop);
  return (
    <div className="horizon" data-view={view} data-flying={flight?.view} aria-busy={!!flight}>
      <Sky launch={launch} />
      {stops.map(stop => (
        <StarPoint key={stop.view + stop.id} stop={stop} leaving={!!flight && stop === current} />
      ))}
      <header className="horizon-header" inert={!!flight}>
        <SocialLinks />
        <Link href="/" className="signature" aria-label="Shayan Sharvini, home">
          Shayan Sharvini
        </Link>
      </header>
      {children}
      <nav className="horizon-nav" aria-label="Portfolio" inert={!!flight}>
        <Link href={about ? '/' : '/about-me'} onNavigate={about ? undefined : depart('about')}>
          <Arrow />{about ? 'Home' : 'About Me'}
        </Link>
        <svg className="spark" aria-hidden="true" viewBox="-15 -15 30 30" fill="currentColor">
          <path d="M0-15C1-2 1-2 14 0 1 1 1 2 0 15-1 2-1 1-14 0-1-2-1-2 0-15Z" />
        </svg>
        <Link href={projects ? '/' : '/my-projects'} onNavigate={projects ? undefined : depart('projects')}>
          {projects ? 'Home' : 'My Projects'}<Arrow />
        </Link>
      </nav>
    </div>
  );
}
