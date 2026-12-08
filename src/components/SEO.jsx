import { useEffect } from 'react';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://thehousingstories.in').replace(/\/$/, '');
const DEFAULT_DESCRIPTION = 'Explore flats, apartments and houses for rent or sale in Bengaluru. Find homes by locality, budget, BHK and amenities with The Housing Stories.';

function absoluteUrl(value) {
  if (!value) return '';
  try { return new URL(value, `${SITE_URL}/`).href; } catch { return ''; }
}

function upsertMeta(selector, attributes, content) {
  let node = document.head.querySelector(selector);
  if (!content) {
    if (node) node.remove();
    return;
  }
  if (!node) {
    node = document.createElement('meta');
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    document.head.appendChild(node);
  }
  node.setAttribute('content', String(content));
}

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image,
  type = 'website',
  structuredData,
  noindex = false,
}) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = absoluteUrl(cleanPath);
    const fullTitle = title ? `${title} | The Housing Stories` : 'Flats for Rent and Sale in Bengaluru | The Housing Stories';
    const shareImage = absoluteUrl(image);

    document.title = fullTitle;
    upsertMeta('meta[name="description"]', { name: 'description' }, description || DEFAULT_DESCRIPTION);
    upsertMeta('meta[name="robots"]', { name: 'robots' }, noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, type);
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, fullTitle);
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, description || DEFAULT_DESCRIPTION);
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, 'The Housing Stories');
    upsertMeta('meta[property="og:image"]', { property: 'og:image' }, shareImage);
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, shareImage ? 'summary_large_image' : 'summary');
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, fullTitle);
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description || DEFAULT_DESCRIPTION);
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, shareImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = canonicalUrl;

    document.getElementById('page-structured-data')?.remove();
    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'page-structured-data';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, path, image, type, structuredData, noindex]);

  return null;
}
