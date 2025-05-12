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
          
          <h1 className="text-4xl font-bold mb-8 text-center">Vloom</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              I started Vloom with two close friends in September 2024. We launched our first product on the App Store in early October of the same year and are now very close to launching our web app.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">The Origin Story</h2>
            <p>
              Vloom was born from a personal frustration. I noticed myself and most of my peers using applications like ChatGPT to help understand challenging homework questions. However, these tools often provided overly lengthy answers, and every time you took a photo of your problem and sent it to ChatGPT, it would save to your camera roll—a constant annoyance.
            </p>
            
            <p>
              We created Vloom as an app that feels like you're using Snapchat but you're actually connecting with an AI tutor. Students loved it immediately. Our problem was solved, and everyone else's too. Within our first day of launch, 100 people downloaded the app without any marketing—this was just an app we made for ourselves and close friends.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">Evolution to Web Platform</h2>
            <p>
              After reaching 500 users, we decided to tackle another significant problem our team experienced with studying applications like Quizlet. My team, myself, and basically all of my friends find Quizlet frustrating—it's expensive, hasn't meaningfully changed since 2019, and is essentially just digital flashcards. The learning and quiz sessions leave much to be desired, yet you have to pay $10 a month to use them.
            </p>
            
            <p>
              This led us to develop the Vloom web app. Our vision is to allow students to upload anything they need to study—JPGs, PDFs, YouTube videos, etc.—and instantly transform that content into a comprehensive learning set.
            </p>
            
            <h2 className="text-2xl font-semibold mt-8 mb-4 text-blue-400">Key Features</h2>
            <p>
              Our learning mode leverages AI, so when you don't understand a question, you can have AI explain it better and help you grasp the concept. Users can also access all learning sets created by students from their school.
            </p>
            
            <p>
              We're currently building an algorithm that connects students with relevant content. The idea is that if we're both in the same class and I start creating a learning set, you'll be recommended that set which you can either improve upon or simply use for studying.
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