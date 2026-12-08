import type { Metadata } from 'next';

export const SITE_ORIGIN = 'https://www.sharvini.dev';
export const SITE_NAME = 'Shayan Sharvini';

export const pages = {
  '/': {
    title: 'Shayan Sharvini | AI Founder, Software Developer & Vloom Co-Founder',
    description: 'Shayan Sharvini is a Vancouver-based software developer, Simon Fraser University student, and co-founder of Vloom, with interests in artificial intelligence, machine learning, and software engineering.',
  },
  '/about-me': {
    title: 'About Shayan Sharvini | Developer & Vloom Co-Founder',
    description: 'Meet Shayan Sharvini, a Vancouver software developer, Simon Fraser University computer science student, and co-founder of Vloom.',
  },
  '/early-life': {
    title: 'Early Life | Shayan Sharvini',
    description: 'How Shayan Sharvini’s childhood interest in computers and creative tools led him to coding and building websites.',
  },
  '/goals-after-vloom': {
    title: 'What’s Next | Shayan Sharvini',
    description: 'Shayan Sharvini reflects on building Vloom and his interest in making software that helps people learn and solve practical problems.',
  },
  '/heart': {
    title: 'Thank You for Reading | Shayan Sharvini',
    description: 'A thank-you from Shayan Sharvini to visitors of his portfolio.',
    index: false,
  },
  '/hobbies': {
    title: 'Hobbies & Side Projects | Shayan Sharvini',
    description: 'Explore what Shayan Sharvini does outside work, from building small apps and editing video to snowboarding and running.',
  },
  '/my-education': {
    title: 'Computer Science at Simon Fraser University | Shayan Sharvini',
    description: 'Shayan Sharvini shares his experience studying computer science at Simon Fraser University and learning technical skills independently.',
  },
  '/my-projects': {
    title: 'Building Vloom | Shayan Sharvini',
    description: 'Vloom co-founder Shayan Sharvini describes how it grew from an iOS AI tutor into a study platform with flashcards, quizzes, and lecture tools.',
  },
  '/vloom': {
    title: 'Software Projects | Shayan Sharvini',
    description: 'Explore Shayan Sharvini’s software projects, including Vloom, a Python market data recorder, and the GÖZ interactive video experiment.',
  },
} satisfies Record<string, { title: string; description: string; index?: boolean }>;

type PagePath = keyof typeof pages;

export function canonicalUrl(path: PagePath): string {
  return new URL(path, SITE_ORIGIN).href;
}

export function pageMetadata(path: PagePath): Metadata {
  const page = pages[path];
  const { title, description } = page;
  const url = canonicalUrl(path);
  const index = !('index' in page && page.index === false);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: {
      ...(path === '/about-me'
        ? { type: 'profile', firstName: 'Shayan', lastName: 'Sharvini' }
        : { type: 'website' }),
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_CA',
    },
    twitter: { card: 'summary', title, description },
  };
}

export const indexableUrls = Object.entries(pages)
  .filter(([, page]) => !('index' in page && page.index === false))
  .map(([path]) => new URL(path, SITE_ORIGIN).href);
