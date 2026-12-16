import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
  const root = basePath ? `${basePath}/` : '/';

  return {
    id: root,
    name: 'SofiPsico Journal — היומן הטיפולי',
    short_name: 'סופי פסיקו',
    description:
      'יומן טיפולי, כתיבה אקספרסיבית, תיעוד מחשבות CBT, ויסות סומטי ומעקב הרגלים בעברית — עובד מקומית ואופליין.',
    start_url: root,
    scope: root,
    display: 'standalone',
    orientation: 'portrait',
    dir: 'rtl',
    lang: 'he',
    background_color: '#FAF9F6',
    theme_color: '#1E4D3B',
    icons: [
      {
        src: `${basePath}/pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}/pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${basePath}/pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
