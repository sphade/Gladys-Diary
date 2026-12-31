import type { LayoutServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { API_URL } from '$env/static/private';

export const load: LayoutServerLoad = async ({ request }) => {
	const cookieHeader = request.headers.get('cookie') ?? '';

	const res = await fetch(`${API_URL}/api/app-data`, {
		headers: { cookie: cookieHeader }
	});

	if (res.status === 401) {
		throw redirect(302, '/login');
	}

	if (!res.ok) {
		throw redirect(302, '/login');
	}

	return await res.json();
};
