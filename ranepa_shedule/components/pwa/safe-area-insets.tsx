'use client';

import { useEffect } from 'react';

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function SafeAreaInsets() {
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      if (isStandalone()) {
        root.dataset.standalone = 'true';
      } else {
        delete root.dataset.standalone;
      }
    };

    sync();
    const media = window.matchMedia('(display-mode: standalone)');
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return null;
}
