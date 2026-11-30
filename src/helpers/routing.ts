import {useCallback, useEffect, useState} from 'react';
import {LAYOUT_SPLIT, LAYOUTS, type Layout} from '../constants/layout';

export type AppRoute = {
  category: string | null;
  isNew: boolean;
  noteId: string | null;
  search: string;
  view: Layout;
};

const isLayout = (value: string | null): value is Layout =>
  value !== null && (LAYOUTS as readonly string[]).includes(value);

/** Parses pathname and query string into structured app route state. */
export const parseRoute = (pathname: string, search: string): AppRoute => {
  const segment = pathname.replace(/^\/+|\/+$/g, '');
  const isNew = segment === 'new';
  const noteId = !isNew && segment !== '' ? decodeURIComponent(segment) : null;

  const params = new URLSearchParams(search);
  const category = params.get('category') || null;
  const searchQuery = params.get('search') || '';
  const viewParam = params.get('view');
  const view = isLayout(viewParam) ? viewParam : LAYOUT_SPLIT;

  return {
    category,
    isNew,
    noteId,
    search: searchQuery,
    view,
  };
};

/** Builds a relative URL for the given route, preserving any hash fragment. */
export const buildUrl = (route: AppRoute, hash = ''): string => {
  const path = route.isNew
    ? '/new'
    : route.noteId
      ? `/${encodeURIComponent(route.noteId)}`
      : '/';

  const params = new URLSearchParams();
  if (route.category) {
    params.set('category', route.category);
  }
  if (route.search) {
    params.set('search', route.search);
  }
  if (route.view !== LAYOUT_SPLIT) {
    params.set('view', route.view);
  }

  const query = params.toString();
  return `${path}${query ? `?${query}` : ''}${hash}`;
};

const readWindowRoute = (): AppRoute =>
  parseRoute(window.location.pathname, window.location.search);

/** Syncs app route state with the browser History API. */
export const useAppRoute = () => {
  const [route, setRoute] = useState<AppRoute>(readWindowRoute);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readWindowRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateRoute = useCallback(
    (
      updater: Partial<AppRoute> | ((prev: AppRoute) => AppRoute),
      {replace = false}: {replace?: boolean} = {}
    ) => {
      setRoute(prev => {
        const next =
          typeof updater === 'function' ? updater(prev) : {...prev, ...updater};
        const nextUrl = buildUrl(next, window.location.hash);
        const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

        if (nextUrl !== currentUrl) {
          if (replace) {
            window.history.replaceState(null, '', nextUrl);
          } else {
            window.history.pushState(null, '', nextUrl);
          }
        }

        return next;
      });
    },
    []
  );

  return {route, updateRoute};
};
