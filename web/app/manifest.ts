import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

// Installable app (PWA): laptop, phone and tablet can add Bharat Granth to the home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bharat Library — an open library of India',
    short_name: 'Bharat Library',
    description: 'An open library of India: great texts in the original, verse by verse, with audio, and study help.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fbfaf7',
    theme_color: '#fbfaf7',
    orientation: 'any',
    categories: ['books', 'education', 'reference'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
