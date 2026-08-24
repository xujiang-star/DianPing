import { supabase } from './supabase';

const BUCKET_NAME = 'shop-images';

export function getImageUrl(path: string | null | undefined): string {
  if (!path) return '';

  if (path.startsWith('http')) {
    return path;
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
  return data?.publicUrl || '';
}
