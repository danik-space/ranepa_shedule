import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Расписание НИУ РАНХиГС',
    short_name: 'Расписание',
    description: 'Расписание занятий Нижегородского института управления',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'ru',
    background_color: '#232325',
    theme_color: '#232325',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512-maskable.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
