'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

interface PlanetProps {
  name: string;
  href: string;
  color: string;
  size: number;
  position: { top: string; left: string };
  children?: ReactNode;
}

export default function Planet({ name, href, color, size, position, children }: PlanetProps) {
  return (
    <>
      <Link href={href} className="block">
        <div
          className="planet"
          style={{
            backgroundColor: color,
            width: `${size}px`,
            height: `${size}px`,
            top: position.top,
            left: position.left,
          }}
        >
          {children}
        </div>
        <div
          className="planet-label"
          style={{
            top: `calc(${position.top} + ${size}px + 5px)`,
            left: position.left,
            transform: 'translateX(-50%)',
          }}
        >
          {name}
        </div>
      </Link>
    </>
  );
} 