'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';

export default function HeartPage() {
  const [showThankYou, setShowThankYou] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    // Ensure body has proper overflow settings
    document.body.style.overflow = 'auto';
    document.body.style.height = '100%';
    
    // Create audio element
    audioRef.current = new Audio('/sounds/thank-you.mp3');
    
    // Show thank you message after a short delay
    const timer = setTimeout(() => {
      setShowThankYou(true);
      
      // Play audio
      if (audioRef.current) {
        audioRef.current.volume = 0.6; // Adjust volume
        audioRef.current.play().catch(err => console.log('Audio playback error:', err));
      }
      
      // Trigger confetti
      fireConfetti();
    }, 800);
    
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = '';
      document.body.style.height = '';
      
      // Stop audio when unmounting
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);
  
  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;
    
    const colors = ['#ff0000', '#ff69b4', '#ff1493', '#ff00ff', '#ffffff'];
    
    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.65 },
        colors: colors,
      });
      
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.65 },
        colors: colors,
      });
      
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };
  
  return (
    <div className="w-full min-h-screen relative bg-black text-white overflow-auto">
      <div className="flex flex-col items-center justify-center py-10 h-screen">
        <h1 className="text-7xl font-bold mb-12 text-center animate-pulse">❤️</h1>
        
        {showThankYou && (
          <div className="text-center">
            <div className="animate-bounce-in">
              <h2 className="text-5xl font-extrabold mb-10 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
                Thank You For Reading!
              </h2>
            </div>
          </div>
        )}
        
        <div className="mt-16">
          <Link 
            href="/" 
            className="px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-full hover:from-pink-500 hover:to-purple-500 transition-all shadow-lg hover:shadow-xl"
          >
            Back to Solar System
          </Link>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        
        .animate-bounce-in {
          animation: bounceIn 1s ease-out;
        }
      `}</style>
    </div>
  );
} 