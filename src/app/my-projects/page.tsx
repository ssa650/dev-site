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
          
          <h1 className="text-4xl font-bold mb-8 text-center">Vloom</h1>
          
          <div className="space-y-8 text-lg leading-relaxed">
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">How it started</h2>
              <p className="mb-3">
                I co-founded Vloom with two close friends in September 2024. Our first product was an iOS AI tutor built to help students work through homework questions.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">The web app</h2>
              <p className="mb-3">
                Vloom is now a beta study platform for organizing notes, creating flashcards and practicing with quizzes. Students can create study material manually and use AI help to work through difficult concepts. The product is still evolving.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Learning from lectures</h2>
              <p className="mb-3">
                Lecture tools support recording and transcription, with AI-generated notes and help exploring lecture content. The aim is to bring these study workflows together and make learning more efficient and accessible.
              </p>
            </div>

            <p>
              <a href="https://vloom.ai" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">Visit Vloom<span className="sr-only"> (opens in a new tab)</span></a>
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