'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function MyProjectsPage() {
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
          
          <h1 className="text-4xl font-bold mb-8 text-center">My Projects</h1>
          
          <div className="space-y-8 text-lg leading-relaxed">
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Vloom</h2>
              <p className="mb-3">
                My main and first major project is Vloom, which has evolved through two distinct phases:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <span className="font-medium">First Version:</span> An iOS app featuring an AI tutor that helped users solve any questions they uploaded.
                </li>
                <li>
                  <span className="font-medium">Current Version:</span> A comprehensive web application that includes various features to help students study and learn, while still maintaining the tutor functionality.
                </li>
              </ul>
            </div>
            
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Other Projects</h2>
              <p className="mb-3">
                Beyond Vloom, I've developed several smaller projects and tools for myself and friends:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <span className="font-medium">Driving Exam Booker:</span> My most popular tool among high school friends was a web crawler that automatically booked driving exams for the earliest available date. This became particularly valuable during COVID when securing exam slots was nearly impossible.
                </li>
                <li>
                  <span className="font-medium">Local Business Websites:</span> I've designed and sold numerous websites to businesses in my local area.
                </li>
                <li>
                  <span className="font-medium">E-commerce Ventures:</span> I've launched several e-commerce websites, with my first dating back to 6th grade.
                </li>
              </ul>
            </div>
            
            <p>
              I enjoy creating practical solutions that solve real problems, whether they're for my personal use or to help those around me.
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