import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/my-education');

export default function MyEducationPage() {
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
          
          <h1 className="text-4xl font-bold mb-8 text-center">My Education</h1>
          
          <div className="space-y-6 text-lg leading-relaxed">
            <p>
              I&apos;m currently in my second year of Computer Science at Simon Fraser University. However, I believe many of the most valuable skills I possess today are ones I&apos;ve taught myself.
            </p>
            
            <p>
              From a young age, I&apos;ve maintained a strong curiosity about how things work. This natural inquisitiveness has always pushed me to ask questions and seek knowledge. Having had access to computers and the internet for essentially my entire life has enabled me to learn about virtually anything that captures my interest.
            </p>
            
            <p>
              This combination of formal education and self-directed learning has given me both structured knowledge and the ability to quickly adapt to new technologies and challenges.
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
