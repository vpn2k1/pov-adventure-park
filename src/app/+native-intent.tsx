/** Map this app's public URL prefix to its Expo Router routes. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    const url = new URL(path, 'https://api.vpndigital.io.vn');
    if (url.origin !== 'https://api.vpndigital.io.vn') return path;
    if (url.pathname === '/pov') return `/${url.search}${url.hash}`;
    if (url.pathname.startsWith('/pov/')) {
      return `${url.pathname.slice('/pov'.length)}${url.search}${url.hash}`;
    }
    return path;
  } catch {
    return '/';
  }
}
