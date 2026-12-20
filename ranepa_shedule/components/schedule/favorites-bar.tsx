'use client';

import { XIcon } from 'lucide-react';
import type { SelectItem } from '@/types/schedule';
import { favoriteKey } from '@/lib/favorites-storage';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';

interface FavoritesBarProps {
  favorites: SelectItem[];
  selectedItem: SelectItem | null;
  onSelect: (item: SelectItem) => void;
  onRemove: (item: SelectItem) => void;
  title?: string;
}

export function FavoritesBar({
  favorites,
  selectedItem,
  onSelect,
  onRemove,
  title = 'Избранное',
}: FavoritesBarProps) {
  if (favorites.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {title ? <p className="text-xs font-medium text-muted-foreground">{title}</p> : null}
      <div className="flex flex-wrap gap-2">
        {favorites.map((favorite) => {
          const selected =
            selectedItem?.oid === favorite.oid && selectedItem.type === favorite.type;
          return (
            <ButtonGroup key={favoriteKey(favorite)}>
              <Button
                variant={selected ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => onSelect(favorite)}
              >
                {favorite.value}
              </Button>
              <Button
                variant={selected ? 'secondary' : 'outline'}
                size="icon-sm"
                aria-label={`Убрать ${favorite.value} из избранного`}
                onClick={() => onRemove(favorite)}
              >
                <XIcon />
              </Button>
            </ButtonGroup>
          );
        })}
      </div>
    </div>
  );
}
