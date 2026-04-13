import { kv } from '@vercel/kv';
import initialLinks from '../data/links.json';

type LinkItem = {
  title: string;
  url: string;
  type: 'exercise' | 'video' | 'file' | 'link';
};

type Category = {
  category: string;
  items: LinkItem[];
};

const KV_KEY = 'toefl_links';

export async function getLinks(): Promise<Category[]> {
  try {
    const data = await kv.get<Category[]>(KV_KEY);
    if (!data) {
      // If KV is empty, seed it with the initial JSON data
      await kv.set(KV_KEY, initialLinks);
      return initialLinks as Category[];
    }
    return data;
  } catch (error) {
    console.error('Failed to fetch from KV:', error);
    return initialLinks as Category[];
  }
}

export async function addLink(categoryName: string, newItem: LinkItem): Promise<boolean> {
  try {
    const data = await getLinks();
    const newData = data.map(cat => {
      if (cat.category === categoryName) {
        return { ...cat, items: [...cat.items, newItem] };
      }
      return cat;
    });

    // If category doesn't exist, create it
    if (!data.some(cat => cat.category === categoryName)) {
      newData.push({ category: categoryName, items: [newItem] });
    }

    await kv.set(KV_KEY, newData);
    return true;
  } catch (error) {
    console.error('Failed to add link to KV:', error);
    return false;
  }
}
