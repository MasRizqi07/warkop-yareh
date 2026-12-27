'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

export function useRealityResource<T>(endpoint: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cursor, setCursor] = useState<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const load = useCallback(
    async (after?: string) => {
      active.current?.abort();
      const controller = new AbortController();
      active.current = controller;
      setLoading(true);
      setError('');
      try {
        const result = await apiFetch<{
          data: T[];
          nextCursor?: string | null;
        }>(
          after ? endpoint + '?cursor=' + encodeURIComponent(after) : endpoint,
          { signal: controller.signal }
        );
        if (controller.signal.aborted) return;
        if (!Array.isArray(result.data))
          throw new Error('Respons penyimpanan tidak valid');
        setRows((previous) =>
          after ? [...previous, ...result.data] : result.data
        );
        setCursor(result.nextCursor ?? null);
      } catch (cause: unknown) {
        if (controller.signal.aborted) return;
        if (!after) {
          setRows([]);
          setCursor(null);
        }
        setError(
          cause instanceof Error ? cause.message : 'Data belum dapat dimuat'
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [endpoint]
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => {
      window.clearTimeout(timer);
      active.current?.abort();
    };
  }, [load]);
  return {
    rows,
    loading,
    error,
    reload: () => load(),
    more: cursor ? () => load(cursor) : undefined,
  };
}

let pendingEditors = 0;

function confirmNavigation(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.shiftKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  const link =
    event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (
    !(link instanceof HTMLAnchorElement) ||
    link.target === '_blank' ||
    link.hasAttribute('download')
  )
    return;
  if (
    link.origin === location.origin &&
    link.pathname === location.pathname &&
    link.search === location.search
  )
    return;
  if (!window.confirm('Buang perubahan yang belum disimpan?')) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function confirmUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
}

export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    if (++pendingEditors === 1) {
      window.addEventListener('beforeunload', confirmUnload);
      document.addEventListener('click', confirmNavigation, true);
    }
    return () => {
      if (--pendingEditors === 0) {
        window.removeEventListener('beforeunload', confirmUnload);
        document.removeEventListener('click', confirmNavigation, true);
      }
    };
  }, [dirty]);
}
