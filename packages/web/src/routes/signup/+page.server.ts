import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { API_URL } from '$env/static/private';

export const load: PageServerLoad = async ({ request }) => {
	const cookieHeader = request.headers.get('cookie') ?? '';

	const res = await fetch(`${API_URL}/api/app-data`, {
		headers: { cookie: cookieHeader }
	});

	if (res.ok) {
		throw redirect(302, '/app');
	}
};
