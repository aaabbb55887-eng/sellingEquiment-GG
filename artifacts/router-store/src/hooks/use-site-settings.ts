import { useQuery } from '@tanstack/react-query';

export interface SiteSettings {
  storeName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  accentColor: string;
  announcementBar: string;
  announcementEnabled: string;
  featuredProductId: string;
  heroBgType: 'none' | 'image' | 'video' | string;
  heroBgImageUrl: string;
  heroBgVideoUrl: string;
  heroProductImageUrl: string;
  heroProductImageX: string;
  heroProductImageY: string;
  heroProductImageZoom: string;
}

export function useSiteSettings() {
  return useQuery<SiteSettings>({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('Failed to load site settings');
      return res.json();
    },
    staleTime: 60_000,
  });
}
