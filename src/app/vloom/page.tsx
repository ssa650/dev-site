'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function VloomPage() {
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
          
          <h1 className="text-4xl font-bold mb-8 text-center">Projects</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">Vloom</h2>
            <p>
              I co-founded Vloom with two friends, starting with an AI tutor and growing it into a web platform for studying. Notes, flashcards, quizzes and lecture tools bring learning material into one place, with AI help for working through difficult concepts.
            </p>
            <p>
              <a href="https://vloom.ai" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">Visit Vloom<span className="sr-only"> (opens in a new tab)</span></a>
            </p>

            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">Polymarket bot</h2>
            <p>
              A Python data recorder for Polymarket’s Bitcoin Up/Down five-minute markets. It captures order books, trades and per-second market snapshots through WebSocket ingestion, storing the data in SQLite for analysis and ML research. The recorder captures data; it does not execute trades.
            </p>

            <p>
              <a href="https://github.com/ssa650/polymarket-btc-bot" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">View Polymarket bot on GitHub<span className="sr-only"> (opens in a new tab)</span></a>
            </p>

            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">GÖZ</h2>
            <p>
              An adaptive video experiment where your gaze can change the prompt for the next generated scene. Calibrated webcam gaze feeds local attention rules that adapt the next video request. Completed videos can stream while the local download continues. EEG integration is experimental; it is not a verified measure of preference.
            </p>
            <p>
              <a href="https://github.com/ssa650/goz" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">View GÖZ on GitHub<span className="sr-only"> (opens in a new tab)</span></a>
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