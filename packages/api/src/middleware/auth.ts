import { createMiddleware } from 'hono/factory';
import { auth } from '../auth';

type AuthUser = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	createdAt: Date;
	updatedAt: Date;
};

type AuthSession = {
	id: string;
	expiresAt: Date;
	token: string;
	createdAt: Date;
	updatedAt: Date;
	ipAddress: string | null;
	userAgent: string | null;
	userId: string;
};

export type AuthEnv = {
	Variables: {
		user: AuthUser;
		session: AuthSession;
	};
};

export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
	if (!auth) {
		return c.json({ error: 'Auth not configured' }, 503);
	}

	const session = await auth.api.getSession({ headers: c.req.raw.headers });

	if (!session) {
		return c.json({ error: 'Unauthorized' }, 401);
	}

	c.set('user', session.user as AuthUser);
	c.set('session', session.session as AuthSession);
	await next();
});
