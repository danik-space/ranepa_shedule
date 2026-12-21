'use client';

import { useEffect, useRef } from 'react';

export function useScrollToToday<T extends HTMLElement>(enabled: boolean, key: string) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;
    node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, [enabled, key]);

  return ref;
}
