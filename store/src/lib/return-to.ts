const PARAM = 'returnTo'

export function loginPath(currentUrl: string) {
  const { pathname, search } = new URL(currentUrl)
  if (pathname === '/') return '/login'
  return `/login?${new URLSearchParams({ [PARAM]: pathname + search }).toString()}`
}

/** Where to go after logging in. Anything that is not a page of this site is ignored. */
export function readReturnTo(loginUrl: string) {
  const { origin, searchParams } = new URL(loginUrl)
  const target = URL.parse(searchParams.get(PARAM) ?? '/', origin)
  if (!target || target.origin !== origin || target.pathname.startsWith('//')) return '/'
  return target.pathname + target.search
}
