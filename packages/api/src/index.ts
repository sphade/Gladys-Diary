import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authRoutes } from './routes/auth';
import { letterRoutes } from './routes/letters';
import { folderRoutes } from './routes/folders';
import { appDataRoute } from './routes/app-data';

const app = new Hono()
	.use(
		'/*',
		cors({
			origin: process.env.ORIGIN || 'http://localhost:5173',
			credentials: true,
			allowMethods: ['GET', 'POST', 'PATCH', 'DELETE'],
			allowHeaders: ['Content-Type']
		})
	)
	.route('/', authRoutes)
	.route('/api', letterRoutes)
	.route('/api', folderRoutes)
	.route('/api', appDataRoute);

export type AppType = typeof app;
export default {
	port: Number(process.env.PORT) || 8787,
	fetch: app.fetch
};
