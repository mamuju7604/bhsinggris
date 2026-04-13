"use server";

import { revalidatePath } from 'next/cache';
import { addLink } from '@/lib/kv';

export async function addLinkAction(formData: FormData) {
  const adminPassword = formData.get('password') as string;
  const category = formData.get('category') as string;
  const title = formData.get('title') as string;
  const url = formData.get('url') as string;
  const type = formData.get('type') as any;

  // Simple security check
  const SECRET = process.env.ADMIN_PASSWORD || 'monanta123'; // Default fallback if not set
  
  if (adminPassword !== SECRET) {
    return { success: false, error: 'Password Admin salah!' };
  }

  if (!category || !title || !url) {
    return { success: false, error: 'Semua kolom harus diisi!' };
  }

  const result = await addLink(category, { title, url, type });
  
  if (result) {
    revalidatePath('/');
    return { success: true };
  } else {
    return { success: false, error: 'Gagal menyimpan ke database.' };
  }
}
