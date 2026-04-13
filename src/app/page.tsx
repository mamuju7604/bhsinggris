import HomeClient from './HomeClient';
import { getLinks } from '@/lib/kv';

export const dynamic = 'force-dynamic'; // Ensure we always get fresh data

export default async function Home() {
  const initialData = await getLinks();

  return (
    <HomeClient initialData={initialData} />
  );
}
