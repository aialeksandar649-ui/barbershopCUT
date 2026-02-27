let lastRoute: { kind: 'push' | 'replace'; path: string; at: number } | null = null;

const MIN_INTERVAL_MS = 500;

function normalizePath(target: unknown): string {
  if (typeof target === 'string') return target;
  if (target && typeof target === 'object' && 'pathname' in target) {
    const p = (target as { pathname?: unknown }).pathname;
    if (typeof p === 'string') return p;
  }
  return String(target ?? '');
}

export function safePush(router: { push: (href: any) => void }, href: any) {
  const now = Date.now();
  const path = normalizePath(href);
  if (lastRoute && lastRoute.kind === 'push' && lastRoute.path === path && now - lastRoute.at < MIN_INTERVAL_MS) {
    return;
  }
  lastRoute = { kind: 'push', path, at: now };
  router.push(href);
}

export function safeReplace(router: { replace: (href: any) => void }, href: any) {
  const now = Date.now();
  const path = normalizePath(href);
  if (lastRoute && lastRoute.kind === 'replace' && lastRoute.path === path && now - lastRoute.at < MIN_INTERVAL_MS) {
    return;
  }
  lastRoute = { kind: 'replace', path, at: now };
  router.replace(href);
}

