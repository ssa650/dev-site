'use client';

import { useMemo } from 'react';

interface Star {
  id: number;
  size: number;
  x: number;
  y: number;
  opacity: number;
  animationDelay: string;
  animationDuration: string;
}

export default function StarField() {
  // Generate stars with useMemo to avoid regenerating on each render
  const stars = useMemo(() => {
    const starCount = 300;
    return Array.from({ length: starCount }, (_, i) => ({
      id: i,
      size: Math.random() * 2 + 0.5,
      x: Math.random() * 100,
      y: Math.random() * 100,
      opacity: Math.random() * 0.5 + 0.5,
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${Math.random() * 3 + 2}s`,
    }));
  }, []);
  
  // Generate shooting stars
  const shootingStars = useMemo(() => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      top: Math.random() * 70 + 10,
      left: Math.random() * 70 + 10,
      width: Math.random() * 100 + 50,
      angle: Math.random() * 60 - 30,
      delay: Math.random() * 15,
      duration: Math.random() * 3 + 7,
    }));
  }, []);
  
  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Small stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full animate-twinkle"
          style={{
            width: `${star.size}px`,
            height: `${star.size}px`,
            left: `${star.x}%`,
            top: `${star.y}%`,
            opacity: star.opacity,
            animationDelay: star.animationDelay,
            animationDuration: star.animationDuration,
          }}
        />
      ))}
      
      {/* Larger brighter stars with shimmer effect */}
      {stars.slice(0, 20).map((star) => (
        <div
          key={`bright-${star.id}`}
          className="absolute bg-white rounded-full animate-shimmer"
          style={{
            width: `${star.size + 1.5}px`,
            height: `${star.size + 1.5}px`,
            left: `${(star.x + 5) % 100}%`,
            top: `${(star.y + 7) % 100}%`,
            animationDelay: `${star.id * 0.2}s`,
          }}
        />
      ))}
      
      {/* Shooting stars */}
      {shootingStars.map((star) => (
        <div
          key={`shooting-${star.id}`}
          className="absolute h-px bg-white opacity-0 animate-shooting-star"
          style={{
            width: `${star.width}px`,
            top: `${star.top}%`,
            left: `${star.left}%`,
            transform: `rotate(${star.angle}deg)`,
            boxShadow: '0 0 4px 1px rgba(255, 255, 255, 0.8)',
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}
      
      {/* A few distant galaxies or nebulas */}
      <div 
        className="absolute w-20 h-16 rounded-full opacity-10 blur-xl"
        style={{
          background: 'radial-gradient(circle, rgba(147,51,234,1) 0%, rgba(79,70,229,0.2) 70%, transparent 100%)',
          top: '15%',
          left: '75%',
        }}
      />
      <div 
        className="absolute w-28 h-20 rounded-full opacity-8 blur-xl"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,1) 0%, rgba(219,39,119,0.2) 70%, transparent 100%)',
          top: '70%',
          left: '15%',
        }}
      />
      <div 
        className="absolute w-24 h-18 rounded-full opacity-8 blur-xl"
        style={{
          background: 'radial-gradient(ellipse, rgba(59,130,246,1) 0%, rgba(37,99,235,0.2) 70%, transparent 100%)',
          top: '30%',
          left: '80%',
          transform: 'rotate(45deg)',
        }}
      />
    </div>
  );
} 