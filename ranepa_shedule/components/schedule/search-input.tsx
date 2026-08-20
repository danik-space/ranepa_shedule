'use client';

import React from 'react';
import { Search, BookOpen, User, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { SelectItem } from '@/types/schedule';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  results: SelectItem[];
  onSelected: (item: SelectItem) => void;
  showResults: boolean;
  onOpenResults: () => void;
  onCloseResults: () => void;
  onClear: () => void;
}

export function SearchInput({
  value,
  onChange,
  results,
  onSelected,
  showResults,
  onOpenResults,
  onCloseResults,
  onClear,
}: SearchInputProps) {
  return (
    <div className="relative w-full mb-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Введите название группы или ФИО преподавателя"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (e.target.value) onOpenResults();
          }}
          onFocus={onOpenResults}
          className="pl-10 pr-10 h-12 text-base rounded-xl border-muted/50 shadow-sm focus-visible:ring-2"
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-card border border-border rounded-xl shadow-lg overflow-hidden">
          <ScrollArea className="max-h-80">
            <ul className="py-1">
              {results.map((item) => (
                <li key={item.oid}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelected(item);
                      onCloseResults();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent transition-colors group"
                  >
                    {item.type === '0' ? (
                      <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
                    ) : (
                      <User className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
                    )}
                    <span className="text-sm">{item.value}</span>
                    <span className="ml-auto text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {item.type === '0' ? 'группа' : 'преподаватель'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
