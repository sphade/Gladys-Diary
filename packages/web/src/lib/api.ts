import { hc } from 'hono/client';
import type { AppType } from '@gladys/api';
import { PUBLIC_API_URL } from '$env/static/public';

export const api = hc<AppType>(PUBLIC_API_URL, {
	init: { credentials: 'include' }
});
