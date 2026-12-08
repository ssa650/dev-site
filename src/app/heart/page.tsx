import HeartExperience from './HeartExperience';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/heart');

export default function HeartPage() {
  return <HeartExperience />;
}
