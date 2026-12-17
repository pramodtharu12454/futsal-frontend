'use client';

import { useEffect } from 'react';

export function ContentProtection() {
  useEffect(() => {
    const preventContext = (e: MouseEvent) => {
      e.preventDefault();
    };

    const preventCopyCut = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      e.preventDefault();
    };

    const preventDrag = (e: DragEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'IMG') {
        e.preventDefault();
      }
    };

    const preventKeys = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && ['INPUT', 'TEXTAREA'].includes(target.tagName);

      if ((e.ctrlKey || e.metaKey) && !isInput) {
        const key = e.key.toLowerCase();
        if (['c', 'x', 'u', 's', 'p'].includes(key)) {
          e.preventDefault();
        }
      }
    };

    document.addEventListener('copy', preventCopyCut);
    document.addEventListener('cut', preventCopyCut);
    document.addEventListener('dragstart', preventDrag);
    document.addEventListener('keydown', preventKeys);

    return () => {
      document.removeEventListener('copy', preventCopyCut);
      document.removeEventListener('cut', preventCopyCut);
      document.removeEventListener('dragstart', preventDrag);
      document.removeEventListener('keydown', preventKeys);
    };
  }, []);

  return null;
}
