'use client';

interface LogoProps {
  title: string;
}

export default function Logo({ title }: LogoProps) {
  return (
    <div className="relative flex items-center justify-center">
      <div className="relative flex items-center justify-center w-72 h-20">
        <h1 className="relative text-3xl font-extrabold text-white tracking-wide z-10">
          {title}
        </h1>
      </div>
    </div>
  );
} 
