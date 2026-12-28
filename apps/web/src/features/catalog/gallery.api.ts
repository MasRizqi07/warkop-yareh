import { api } from '@/lib/api';

export interface VenuePhoto {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  provenance: string;
}

export async function getGallery(signal: AbortSignal): Promise<VenuePhoto[]> {
  const { data } = await api.get<{ data: VenuePhoto[] }>('/reality/gallery/public', { signal });
  if (!Array.isArray(data.data)) throw new Error('Respons galeri tidak valid');
  return data.data.filter(asset => {
    if (!['VERIFIED_VENUE_PHOTO','VERIFIED_BRANCH_PHOTO'].includes(asset?.provenance)) return false;
    try {
      const url = new URL(asset.imageUrl);
      return url.protocol === 'https:' && !url.username && !url.password && !!asset.title?.trim();
    } catch {
      return false;
    }
  });
}
