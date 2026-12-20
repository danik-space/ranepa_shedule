'use client';

import { CircleAlertIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface ScheduleErrorProps {
  message: string;
  onRetry?: () => void;
}

export function ScheduleError({ message, onRetry }: ScheduleErrorProps) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Не удалось загрузить данные</AlertTitle>
      <AlertDescription>
        <div className="flex flex-col gap-3">
          <p>{message}</p>
          {onRetry ? (
            <Button variant="outline" size="sm" onClick={onRetry} className="w-fit">
              Повторить
            </Button>
          ) : null}
        </div>
      </AlertDescription>
    </Alert>
  );
}
