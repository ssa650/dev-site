'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function EarlyLifePage() {
  // Ensure body has proper overflow settings
  useEffect(() => {
    document.body.style.overflow = 'auto';
    document.body.style.height = '100%';
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, []);

  return (
    <div className="w-full min-h-screen relative bg-black text-white overflow-auto">
      <div className="flex flex-col items-center py-10 pb-24 w-full">
        <div className="w-full max-w-2xl px-5 md:px-6">
          <div className="w-full flex mb-8">
            <Link 
              href="/" 
              className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Back to Solar System
            </Link>
          </div>
          
          <h1 className="text-4xl font-bold mb-8 text-center">Early Life</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              Born on March 8th, 2005, in Lions Gate Hospital, North Vancouver, BC, Canada, I was introduced to technology from the very beginning. My father, a computer programmer, would often have me sitting on his lap while he worked, occasionally introducing me to classics like Pac-Man.
            </p>
            
            <p>
              By age 4 in 2009, I began using our family computer independently. My earliest memories involve exploring Batman fan forums (I really liked batman). Later that year, my dad got an iPhone 3GS, which absolutely captivated me. The following year, I received an Xbox 360 Slim and a Nintendo 3DS, cementing my connection to technology.
            </p>
            
            <p>
              From then on, I spent as much time as possible on computers browsing the internet, watching YouTube, and playing video games. At age 10, I received my first personal devices: a Mac Mini and an iPhone 5C. By this point, my curiosity about how technology worked had blossomed into a genuine passion.
            </p>
            
            <p>
              This curiosity led me to learn coding, and I even started jailbreaking my devices to understand them better. In sixth grade, I was DDOS'd while playing CSGO on my PC this sparked my interest in networking. Around the same time, I experimented with e-commerce, building basic websites drop-shipping fidget spinners.
            </p>
            
            <p>
              In seventh grade, my Steam account was compromised, sending me down a rabbit hole of cybersecurity learning. Meanwhile, I watched the YouTubers I followed gain massive popularity as social media experienced exponential growth. This inspired me to explore photo and video editing as creative outlets.
            </p>
            
            <p>
              Throughout elementary and high school, I dedicated most of my time to pursuing these passions, laying the foundation for my journey in technology.
            </p>
          </div>
          
          <div className="mt-12 flex justify-center mb-10">
            <Link 
              href="/" 
              className="px-6 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              Back to Solar System
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 