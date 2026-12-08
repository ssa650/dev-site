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
        <svg className="h-4 w-4" aria-hidden="true" viewBox="-2 -2 28 28" fill="currentColor">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.03-1.85-3.03-1.85 0-2.14 1.44-2.14 2.93v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.77 13.02H3.56V9h3.55v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
        </svg>
        LinkedIn<span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={personalProfiles.x} target="_blank" rel="noopener noreferrer" className={`${linkClassName} px-1`}>
        <svg className="h-4 w-4" aria-hidden="true" viewBox="-2 -2 28 28" fill="currentColor">
          <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.84L0 1.15h7.59l5.25 6.94 6.06-6.94Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z" />
        </svg>
        <span className="sr-only">X (opens in a new tab)</span>
      </a>
      <a href={personalProfiles.instagram} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        <svg className="h-4 w-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none"/></svg>
        Instagram<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </nav>
  );
}
