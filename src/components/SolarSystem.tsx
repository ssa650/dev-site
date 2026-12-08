'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Planet {
  name: string;
  label?: string;
  image: string;
  baseSize: number;
  baseOrbitRadius: number;
  orbitSpeed: number; // Degrees per 16 ms.
  initialPosition: number;
  route: string;
}

const PLANETS: Planet[] = [
  {
    name: 'early life',
    image: '/images/planets/planet-mercury-on-transparent-background-created-with-generative-ai-png-2496960338.png',
    baseSize: 12,
    baseOrbitRadius: 60,
    orbitSpeed: 0.12, // Fastest - closest to sun
    initialPosition: 0,
    route: '/early-life',
  },
  {
    name: 'about me',
    image: '/images/planets/218-2180092_venus-png-2485515088.png',
    baseSize: 15,
    baseOrbitRadius: 85,
    orbitSpeed: 0.08,
    initialPosition: 45,
    route: '/about-me',
  },
  {
    name: 'hobbies',
    image: '/images/planets/purepng.com-earthnatureearthglobeplanetworld-9615246762347dzwa-2382236437.png',
    baseSize: 16,
    baseOrbitRadius: 110,
    orbitSpeed: 0.06,
    initialPosition: 90,
    route: '/hobbies',
  },
  {
    name: 'my projects',
    label: 'Vloom',
    image: '/images/planets/mars_planet_PNG5-717526540.png',
    baseSize: 14,
    baseOrbitRadius: 135,
    orbitSpeed: 0.05,
    initialPosition: 135,
    route: '/my-projects',
  },
  {
    name: 'my education',
    image: '/images/planets/Jupiter-PNG-Free-Image-3636039259.png',
    baseSize: 28,
    baseOrbitRadius: 170,
    orbitSpeed: 0.028,
    initialPosition: 180,
    route: '/my-education',
  },
  {
    name: 'vloom',
    label: 'projects',
    image: '/images/planets/saturn-planet-on-transparent-background-png-1085033215.png',
    baseSize: 26,
    baseOrbitRadius: 205,
    orbitSpeed: 0.02,
    initialPosition: 225,
    route: '/vloom',
  },
  {
    name: 'after vloom',
    label: "what's next for me",
    image: '/images/planets/uranus-planet-isolated-on-transparent-background-free-png-1297739020.png',
    baseSize: 20,
    baseOrbitRadius: 235,
    orbitSpeed: 0.014,
    initialPosition: 270,
    route: '/goals-after-vloom',
  },
  {
    name: '<3',
    image: '/images/planets/celestial-neptune-cut-outs-ready-to-use-images-free-png-4181862096.png',
    baseSize: 19,
    baseOrbitRadius: 260,
    orbitSpeed: 0.01, // Slowest - furthest from sun
    initialPosition: 315,
    route: '/heart',
  },
];

const STORAGE_KEY = 'planetPositions';
const INITIAL_ROTATIONS = Object.fromEntries(
  PLANETS.map((planet) => [planet.name, planet.initialPosition]),
);

function getPosition(planet: Planet, rotation: number, scale: number) {
  const angle = (rotation || planet.initialPosition) * (Math.PI / 180);
  const radius = planet.baseOrbitRadius * scale;
  return {
    left: `calc(50% + ${Math.cos(angle) * radius}px)`,
    top: `calc(50% + ${Math.sin(angle) * radius}px)`,
  };
}

export default function SolarSystem() {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLElement>(null);
  const planetLinksRef = useRef<Record<string, HTMLAnchorElement | null>>({});
  const rotationsRef = useRef({ ...INITIAL_ROTATIONS });
  const storageAvailableRef = useRef(true);

  function savePositions() {
    if (!storageAvailableRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rotationsRef.current));
    } catch {
      storageAvailableRef.current = false;
    }
  }

  useEffect(() => {
    let currentScale = 1;
    let frame = 0;
    let lastFrameTime: number | undefined;
    let lastSaveTime = 0;

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
      for (const { name } of PLANETS) {
        const position = saved?.[name];
        if (typeof position === 'number' && Number.isFinite(position)) {
          rotationsRef.current[name] = position;
        }
      }
    } catch {
      // The default positions also work when storage is unavailable or malformed.
    }

    // Update the same positioned elements directly so orbiting does not re-render React.
    function paintPositions() {
      for (const planet of PLANETS) {
        const link = planetLinksRef.current[planet.name];
        if (!link) continue;
        const { left, top } = getPosition(planet, rotationsRef.current[planet.name], currentScale);
        link.style.left = left;
        link.style.top = top;
      }
    }

    function resize() {
      const container = containerRef.current;
      if (!container) return;
      const orbitDiameterWithBuffer = 280 * 2.2;
      currentScale = Math.min(container.clientWidth, container.clientHeight) / orbitDiameterWithBuffer;
      setScale(currentScale);
      paintPositions();
    }

    function animate(time: number) {
      if (lastFrameTime !== undefined) {
        const delta = time - lastFrameTime;
        for (const { name, orbitSpeed } of PLANETS) {
          rotationsRef.current[name] = (rotationsRef.current[name] + orbitSpeed * delta / 16) % 360;
        }
        paintPositions();

        if (time - lastSaveTime >= 1000) {
          savePositions();
          lastSaveTime = time;
        }
      }

      lastFrameTime = time;
      frame = requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      savePositions();
    };
  }, []);

  function renderPlanet(planet: Planet) {
    const label = planet.label || planet.name;
    const size = Math.max(10, Math.round(planet.baseSize * scale));

    return (
      <Link
        key={planet.name}
        ref={(element) => { planetLinksRef.current[planet.name] = element; }}
        href={planet.route}
        prefetch={false}
        onNavigate={savePositions}
        aria-label={planet.route === '/heart' ? '<3, thank you' : undefined}
        className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-yellow-300"
        style={{
          ...getPosition(planet, planet.initialPosition, 1),
          zIndex: planet.name === 'vloom' ? 5 : 1, // Saturn's rings overlap nearby planets.
          transform: 'translate(-50%, -50%) scale(1)',
          willChange: 'left, top',
        }}
      >
        <div
          className="relative group"
          style={{
            transform: 'scale(1)',
            transition: 'transform 0.2s ease-out',
          }}
          onMouseEnter={(event) => {
            event.currentTarget.style.transform = 'scale(1.25)';
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Image
            src={planet.image}
            alt=""
            width={size}
            height={size}
            className="object-contain"
            priority
          />
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-[10px] text-yellow-300 whitespace-nowrap group-hover:text-yellow-200">
            {label}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <nav ref={containerRef} aria-label="Solar System" className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Sun at the center */}
      <div className="absolute z-10">
        <Image
          src="/images/planets/sun_PNG13424-3366764785.png"
          alt=""
          width={Math.max(20, Math.round(54 * scale))}
          height={Math.max(20, Math.round(54 * scale))}
          className="animate-pulse"
          priority
        />
      </div>

      {/* Orbit paths (rings) */}
      {PLANETS.map((planet) => (
        <div
          key={`orbit-${planet.name}`}
          className="absolute border border-gray-700 rounded-full opacity-30"
          style={{
            width: `${planet.baseOrbitRadius * 2 * scale}px`,
            height: `${planet.baseOrbitRadius * 2 * scale}px`,
          }}
        />
      ))}

      {PLANETS.map(renderPlanet)}
    </nav>
  );
}
