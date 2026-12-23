import JsonLd from '@/components/JsonLd';
import { pageMetadata } from '@/lib/seo';
import { profileStructuredData } from '@/lib/structured-data';

export const metadata = pageMetadata('/about-me');

export default function AboutMePage() {
  return (
    <main className="horizon-content">
      <JsonLd data={profileStructuredData} />
      <article className="horizon-copy about-copy">
        <h1 className="horizon-label">About Me</h1>
        <p className="statement">I take products <br />from 0 to 1.</p>
        <p>
          I’m Shayan, a software developer based in Vancouver.
          I study computer science at Simon Fraser University.
        </p>
        <p>
          I co-founded <a href="https://vloom.ai">Vloom</a> with two friends.
          We started with an iOS tutor and built a study platform that turns lectures
          into notes, flashcards, and quizzes.
        </p>
      </article>
    </main>
  );
}
