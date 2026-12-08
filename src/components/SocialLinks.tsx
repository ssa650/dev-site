import { personalProfiles } from '@/lib/profiles';

const linkClassName = 'inline-flex items-center gap-1 py-1 hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300';

export default function SocialLinks() {
  return (
    <nav aria-label="Social profiles" className="absolute top-2 left-3 z-30 flex items-center gap-4 text-xs text-white">
      <a href={personalProfiles.github} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        <svg className="h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.58 9.58 0 0 1 12 6.83c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>
        GitHub<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={personalProfiles.linkedin} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={personalProfiles.x} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        X<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={personalProfiles.instagram} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        <svg className="h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none"/></svg>
        Instagram<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </nav>
  );
}
