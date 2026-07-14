const TOKEN_KEY = 'netforge_admin_token';

export function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const token = sessionStorage.getItem(TOKEN_KEY) ?? '';
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  return fetch(url, {
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...init.headers,
      Authorization: `Bearer ${token}`,
    },
  });
}
