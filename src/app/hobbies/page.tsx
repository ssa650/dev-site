import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/hobbies');

export default function HobbiesPage() {
  return (
    <main className="content-page w-full min-h-screen relative bg-black text-white overflow-auto">
      <div className="flex flex-col items-center py-10 pb-24 w-full">
        <div className="w-full max-w-2xl px-5 md:px-6">
          <div className="w-full flex mb-8">
            <Link 
              href="/" 
              className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex items-center"
            >
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Back to Solar System
            </Link>
          </div>
          
          <h1 className="text-4xl font-bold mb-8 text-center">Hobbies</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              In my free time, I enjoy building things that I find interesting or useful. For instance, I recently created a calorie tracker app for myself. I also love making video edits from random clips in my camera roll or creating Photoshop projects, just letting creativity flow naturally. When I&apos;m bored, I&apos;ll often find something intriguing to build.
            </p>
            
            <p>
              Beyond my digital pursuits, I&apos;m passionate about staying active. You&apos;ll find me at the gym regularly, snowboarding when there&apos;s snow, cliff diving for an adrenaline rush, or running when the weather is warm. I thrive on challenging myself, finding things that might seem beyond my abilities and figuring out ways to accomplish them.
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
    </main>
  );
}
