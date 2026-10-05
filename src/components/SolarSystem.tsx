'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface Planet {
  name: string;
  label?: string;
  image: string;
  baseSize: number;
  baseOrbitRadius: number;
  orbitSpeed: number; // degrees per second
  initialPosition: number; // degrees
  route: string; // URL path
}

export default function SolarSystem() {
  const router = useRouter();
  const [rotation, setRotation] = useState<Record<string, number>>({});
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const rotationsRef = useRef<Record<string, number>>({});
  const isInitializedRef = useRef<boolean>(false);
  
  // Define planets with their properties (using base sizes that will be scaled)
  const planets: Planet[] = [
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

  // Calculate scale factor based on container size
  useEffect(() => {
    const calculateScale = () => {
      if (!containerRef.current) return;
      
      // Get the container dimensions
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      
      // The furthest planet orbit radius (with some buffer)
      const maxRadius = 280;
      
      // Calculate scale based on container size and maximum orbit
      const widthScale = containerWidth / (maxRadius * 2.2);
      const heightScale = containerHeight / (maxRadius * 2.2);
      
      // Use the smaller scale to ensure everything fits
      const newScale = Math.min(widthScale, heightScale);
      
      setScale(newScale);
    };
    
    // Calculate initial scale
    calculateScale();
    
    // Add resize event listener to update scale when window size changes
    const handleResize = () => {
      calculateScale();
    };
    
    window.addEventListener('resize', handleResize);
    
    // Clean up event listener
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Animation using requestAnimationFrame for smoother animation
  useEffect(() => {
    // Try to load saved positions from localStorage
    if (typeof window !== 'undefined' && !isInitializedRef.current) {
      try {
        const savedPositions = localStorage.getItem('planetPositions');
        
        if (savedPositions) {
          const parsedPositions = JSON.parse(savedPositions);
          rotationsRef.current = parsedPositions;
          setRotation(parsedPositions);
        } else {
          // If no saved positions, use initial positions
          const initialRotations: Record<string, number> = {};
          planets.forEach(planet => {
            initialRotations[planet.name] = planet.initialPosition;
          });
          rotationsRef.current = initialRotations;
          setRotation(initialRotations);
        }
        
        isInitializedRef.current = true;
      } catch (error) {
        console.error('Error loading planet positions:', error);
        // Fall back to initial positions on error
        const initialRotations: Record<string, number> = {};
        planets.forEach(planet => {
          initialRotations[planet.name] = planet.initialPosition;
        });
        rotationsRef.current = initialRotations;
        setRotation(initialRotations);
      }
    }
    
    const animate = (time: number) => {
      if (lastTimeRef.current !== 0) {
        const delta = time - lastTimeRef.current;
        const newRotations = { ...rotationsRef.current };
        
        planets.forEach(planet => {
          // Update rotation based on planet speed (degrees per millisecond)
          newRotations[planet.name] = (newRotations[planet.name] + planet.orbitSpeed * delta / 16) % 360;
        });
        
        rotationsRef.current = newRotations;
        setRotation(newRotations);
        
        // Save positions to localStorage periodically (throttled to avoid performance issues)
        if (typeof window !== 'undefined' && time % 1000 < 20) {
          localStorage.setItem('planetPositions', JSON.stringify(newRotations));
        }
      }
      
      lastTimeRef.current = time;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    // Start animation loop
    animationRef.current = requestAnimationFrame(animate);
    
    // Clean up animation on unmount and save final positions
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      
      // Save current positions to localStorage on unmount
      if (typeof window !== 'undefined') {
        localStorage.setItem('planetPositions', JSON.stringify(rotationsRef.current));
      }
    };
  }, []); // Empty dependency array ensures it only runs once
  
  // Navigate to planet's page
  const navigateToPlanet = (route: string) => {
    // Save planet positions before navigation
    if (typeof window !== 'undefined') {
      localStorage.setItem('planetPositions', JSON.stringify(rotationsRef.current));
    }
    router.push(route);
  };
  
  // Render planets at their current positions with scaled sizes
  const renderPlanet = (planet: Planet) => {
    const angle = (rotation[planet.name] || planet.initialPosition) * (Math.PI / 180);
    const scaledOrbitRadius = planet.baseOrbitRadius * scale;
    const scaledSize = planet.baseSize * scale;
    
    const x = Math.cos(angle) * scaledOrbitRadius;
    const y = Math.sin(angle) * scaledOrbitRadius;
    
    return (
      <div
        key={planet.name}
        className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 hover:opacity-90 cursor-pointer"
        style={{
          left: `calc(50% + ${x}px)`,
          top: `calc(50% + ${y}px)`,
          zIndex: planet.name === 'vloom' ? 5 : 1, // vloom (Saturn) in front due to rings
          transform: `translate(-50%, -50%) scale(1)`,
          willChange: 'left, top',
        }}
        onClick={() => navigateToPlanet(planet.route)}
      >
        <div 
          className="relative group"
          style={{ 
            transform: 'scale(1)',
            transition: 'transform 0.2s ease-out',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.25)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Image
            src={planet.image}
            alt={planet.label || planet.name}
            width={Math.max(10, Math.round(scaledSize))}
            height={Math.max(10, Math.round(scaledSize))}
            className="object-contain"
            priority
          />
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-[10px] text-yellow-300 whitespace-nowrap group-hover:text-yellow-200">
            {planet.label || planet.name}
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Sun at the center */}
      <div className="absolute z-10">
        <Image
          src="/images/planets/sun_PNG13424-3366764785.png"
          alt="Sun"
          width={Math.max(20, Math.round(54 * scale))}
          height={Math.max(20, Math.round(54 * scale))}
          className="animate-pulse"
          priority
        />
      </div>
      
      {/* Orbit paths (rings) */}
      {planets.map((planet) => (
        <div
          key={`orbit-${planet.name}`}
          className="absolute border border-gray-700 rounded-full opacity-30"
          style={{
            width: `${planet.baseOrbitRadius * 2 * scale}px`,
            height: `${planet.baseOrbitRadius * 2 * scale}px`,
          }}
        />
      ))}
      
      {/* Planets */}
      {planets.map(renderPlanet)}
    </div>
  );
} 