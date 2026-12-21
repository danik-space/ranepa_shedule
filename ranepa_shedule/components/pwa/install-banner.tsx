'use client';

import { useSyncExternalStore } from 'react';
import { DownloadIcon, ShareIcon, XIcon } from 'lucide-react';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const DISMISS_KEY = 'ranepa-pwa-install-dismissed';
const DISMISS_EVENT = 'ranepa-pwa-install-dismiss';
const INSTALL_EVENT = 'ranepa-pwa-can-install';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let promptListening = false;

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isIos() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function ensurePromptListener() {
  if (promptListening || typeof window === 'undefined') return;
  promptListening = true;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    window.dispatchEvent(new Event(INSTALL_EVENT));
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.dispatchEvent(new Event(INSTALL_EVENT));
  });
}

function subscribeDismiss(onStoreChange: () => void) {
  window.addEventListener(DISMISS_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(DISMISS_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getDismissed() {
  return localStorage.getItem(DISMISS_KEY) === '1' ? '1' : '0';
}

function subscribeDisplay(onStoreChange: () => void) {
  const media = window.matchMedia('(display-mode: standalone)');
  media.addEventListener('change', onStoreChange);
  window.addEventListener('appinstalled', onStoreChange);
  return () => {
    media.removeEventListener('change', onStoreChange);
    window.removeEventListener('appinstalled', onStoreChange);
  };
}

function getDisplaySnapshot() {
  return `${isStandalone() ? '1' : '0'}${isIos() ? '1' : '0'}`;
}

function subscribeInstall(onStoreChange: () => void) {
  ensurePromptListener();
  window.addEventListener(INSTALL_EVENT, onStoreChange);
  return () => window.removeEventListener(INSTALL_EVENT, onStoreChange);
}

function getCanInstall() {
  return deferredPrompt ? '1' : '0';
}

function dismissBanner() {
  localStorage.setItem(DISMISS_KEY, '1');
  window.dispatchEvent(new Event(DISMISS_EVENT));
}

export function InstallBanner() {
  const dismissed = useSyncExternalStore(subscribeDismiss, getDismissed, () => '1');
  const display = useSyncExternalStore(subscribeDisplay, getDisplaySnapshot, () => '10');
  const canInstall = useSyncExternalStore(subscribeInstall, getCanInstall, () => '0');

  const standalone = display[0] === '1';
  const ios = display[1] === '1';

  if (dismissed === '1' || standalone) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    window.dispatchEvent(new Event(INSTALL_EVENT));
  };

  return (
    <Alert>
      {ios ? <ShareIcon /> : <DownloadIcon />}
      <AlertTitle>Поставить на экран телефона</AlertTitle>
      <AlertDescription>
        {ios
          ? 'Нажмите «Поделиться», затем «На экран Домой». Появится иконка, и расписание откроется как приложение.'
          : canInstall === '1'
            ? 'Установите расписание на домашний экран, чтобы открывать его как приложение.'
            : 'В меню браузера выберите «Установить приложение» или «Добавить на главный экран».'}
      </AlertDescription>
      {!ios && canInstall === '1' ? (
        <div className="col-start-2 mt-2">
          <Button size="sm" onClick={() => void handleInstall()}>
            Установить
          </Button>
        </div>
      ) : null}
      <AlertAction>
        <Button variant="ghost" size="icon-sm" onClick={dismissBanner} aria-label="Скрыть подсказку">
          <XIcon />
        </Button>
      </AlertAction>
    </Alert>
  );
}
