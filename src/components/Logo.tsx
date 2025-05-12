'use client';

interface LogoProps {
  title: string;
}

export default function Logo({ title }: LogoProps) {
  return (
    <div className="relative flex items-center justify-center">
      <div className="relative flex items-center justify-center w-72 h-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-500 rounded-full blur-md opacity-70 animate-pulse"></div>
        <h1 className="relative text-3xl font-extrabold text-white tracking-wide z-10">
          {title}
        </h1>
      </div>
    </div>
  );
} 