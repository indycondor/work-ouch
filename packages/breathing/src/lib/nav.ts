import { createContext, useContext } from 'react';

// Where the Breathing screens live: '/breathing' inside the hub, '' in the standalone app.
export const BaseContext = createContext('');

/** Turns an app path like '/imst' into the real URL for wherever Breathing is mounted. */
export function useTo(): (path: string) => string {
  const base = useContext(BaseContext);
  return (path) => (path === '/' ? base || '/' : base + path);
}
