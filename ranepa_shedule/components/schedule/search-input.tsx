'use client';

import { BookOpenIcon, UserIcon } from 'lucide-react';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import type { SelectItem } from '@/types/schedule';

interface SearchInputProps {
  items: SelectItem[];
  value: SelectItem | null;
  onValueChange: (item: SelectItem | null) => void;
  loading?: boolean;
  disabled?: boolean;
}

export function SearchInput({
  items,
  value,
  onValueChange,
  loading = false,
  disabled = false,
}: SearchInputProps) {
  return (
    <Combobox
      items={items}
      value={value}
      onValueChange={(next) => onValueChange(next ?? null)}
      itemToStringValue={(item) => item.value}
      itemToStringLabel={(item) => item.value}
      isItemEqualToValue={(item, selected) => item.oid === selected.oid && item.type === selected.type}
      autoHighlight
      limit={50}
      locale="ru"
      disabled={disabled || loading}
    >
      <ComboboxInput
        placeholder="Группа или преподаватель"
        showClear
        disabled={disabled || loading}
        className="w-full"
      />
      <ComboboxContent className="!w-[min(24rem,calc(100vw-1.5rem))] !min-w-[min(24rem,calc(100vw-1.5rem))]">
        <ComboboxEmpty>
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <Spinner />
              Загрузка списка
            </span>
          ) : (
            'Ничего не найдено'
          )}
        </ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={`${item.type}-${item.oid}`} value={item}>
              {item.type === '0' ? <BookOpenIcon /> : <UserIcon />}
              <span className="min-w-0 flex-1 truncate">{item.value}</span>
              <Badge variant="secondary">
                {item.type === '0' ? 'группа' : 'преп.'}
              </Badge>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
