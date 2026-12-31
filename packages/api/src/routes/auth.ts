import { Hono } from 'hono';
import { auth } from '../auth';

export const authRoutes = new Hono().on(['GET', 'POST'], '/api/auth/**', (c) => {
	if (!auth) {
		return c.json({ error: 'Auth not configured' }, 503);
	}
	return auth.handler(c.req.raw);
});
