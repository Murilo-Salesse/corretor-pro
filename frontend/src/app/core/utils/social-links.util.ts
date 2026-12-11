export interface SocialLinkItem {
  key: 'instagram' | 'facebook' | 'youtube' | 'linkedin' | 'tiktok' | 'website';
  label: string;
  url: string;
}

export interface SocialLinkSource {
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  linkedin?: string | null;
  tiktok?: string | null;
  website?: string | null;
}

function normalizeUrl(raw: string, basePrefix?: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (basePrefix) {
    const cleanHandle = trimmed.replace(/^@+/, '');
    return `${basePrefix}${cleanHandle}`;
  }
  return `https://${trimmed}`;
}

export function buildSocialLinks(source?: SocialLinkSource | null): SocialLinkItem[] {
  if (!source) return [];
  const items: SocialLinkItem[] = [];

  if (source.instagram?.trim()) {
    items.push({
      key: 'instagram',
      label: 'Instagram',
      url: normalizeUrl(source.instagram, 'https://instagram.com/'),
    });
  }
  if (source.facebook?.trim()) {
    items.push({
      key: 'facebook',
      label: 'Facebook',
      url: normalizeUrl(source.facebook, 'https://facebook.com/'),
    });
  }
  if (source.youtube?.trim()) {
    items.push({
      key: 'youtube',
      label: 'YouTube',
      url: normalizeUrl(source.youtube, 'https://youtube.com/@'),
    });
  }
  if (source.linkedin?.trim()) {
    items.push({
      key: 'linkedin',
      label: 'LinkedIn',
      url: normalizeUrl(source.linkedin, 'https://linkedin.com/in/'),
    });
  }
  if (source.tiktok?.trim()) {
    items.push({
      key: 'tiktok',
      label: 'TikTok',
      url: normalizeUrl(source.tiktok, 'https://tiktok.com/@'),
    });
  }
  if (source.website?.trim()) {
    items.push({
      key: 'website',
      label: 'Site',
      url: normalizeUrl(source.website),
    });
  }

  return items;
}
