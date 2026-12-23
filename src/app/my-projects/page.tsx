import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/my-projects');

const projects = [
  {
    name: 'Vloom',
    description: 'Turns lectures into notes and flashcards.',
    url: 'https://vloom.ai',
  },
  {
    name: 'Polymarket Bot',
    description: 'Records Bitcoin prediction market data.',
    url: 'https://github.com/ssa650/polymarket-btc-bot',
  },
  {
    name: 'GÖZ',
    description: 'Your gaze shapes the next video scene.',
    url: 'https://github.com/ssa650/goz',
  },
];

export default function MyProjectsPage() {
  return (
    <main className="horizon-content">
      <section className="horizon-copy projects-copy">
        <h1 className="horizon-label">My Projects</h1>
        <ul>
          {projects.map(({ name, description, url }) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <h2>{name}</h2>
                <p>{description}</p>
                <svg width="22" height="22" aria-hidden="true" viewBox="0 0 22 22" stroke="currentColor" fill="none" strokeWidth="1.4">
                  <path d="M3 19 19 3M4 3h15v15" />
                </svg>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
