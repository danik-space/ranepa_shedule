import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Расписание — ПК',
  description: 'Десктопная версия расписания Нижегородского института управления',
};

export default function DesktopRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
