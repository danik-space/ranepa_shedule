'use client';

import { useEffect, useState } from 'react';
import { DesktopLayout } from '@/components/desktop/DesktopLayout';
import { SchedulePage } from '@/components/schedule/schedule-page';
import { Spinner } from '@/components/ui/spinner';

const MOBILE_BREAKPOINT = 768;

export function ScheduleShell() {
  const [viewport, setViewport] = useState<'unknown' | 'mobile' | 'desktop'>('unknown');

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const update = () => setViewport(media.matches ? 'mobile' : 'desktop');
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  if (viewport === 'unknown') {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return viewport === 'mobile' ? <SchedulePage /> : <DesktopLayout />;
}
