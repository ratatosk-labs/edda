import { json } from '@sveltejs/kit';
import { searchIndex } from '$lib/server/content';

export const prerender = true;
export const GET = () => json(searchIndex());
