'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function AboutMePage() {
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
          
          <h1 className="text-4xl font-bold mb-8 text-center">About Me</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              I am a 2nd year Computer Science major at The University of British Columbia, currently living in Vancouver, Canada. Having been using computers since I was 4 years old, technology has been a lifelong companion. I have a deep passion for technology and innovation.
            </p>
            
            <p>
              I love learning and building things.
            </p>
            
            <p>
              When I'm not behind my computer, you'll likely find me running, snowboarding, or cliff diving. Currently, I'm running Vloom, which I co-founded with two friends (you can learn all about Vloom when you visit Saturn).
            </p>
            
            <p>
              My experience spans programming, Photoshop, Adobe Premiere, and social media marketing—all of which I consider forms of art. I'm currently comfortable working with Python, Swift, and JavaScript frameworks such as Next.js and Vue.js. With my love for learning, I expect this list to expand soon.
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