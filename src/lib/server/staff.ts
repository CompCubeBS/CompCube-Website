import { error, fail, redirect } from '@sveltejs/kit';

import { CompCubeError, CompCubeNetworkError } from '$lib/client';
import type { StaffRole, Viewer } from '$lib/types';

export type StaffSection = 'pooling' | 'maps' | 'flairs' | 'players';

// which roles open which part of the staff area, matching the server policies
export const sectionRoles: Record<StaffSection, StaffRole[]> = {
	pooling: ['pooler'],
	maps: ['admin'],
	flairs: ['admin'],
	players: ['admin', 'moderator']
};

export function canOpen(viewer: Viewer | null, section: StaffSection): boolean {
	return Boolean(viewer?.roles.some((role) => sectionRoles[section].includes(role)));
}

/** stops the load when the viewer may not see this section */
export function requireSection(viewer: Viewer | null, section: StaffSection, path: string): void {
	if (!viewer) {
		redirect(303, `/auth/login?returnTo=${encodeURIComponent(path)}`);
	}

	if (!canOpen(viewer, section)) {
		error(403, { message: 'staff_only' });
	}
}

export interface ActionResult {
	ok: boolean;
	// a key under staff.messages, the page translates it
	message: string;
	params?: Record<string, string | number>;
}

/** runs a staff call and turns api errors into a form message, overrides pick a message per status */
export async function runAction(task: () => Promise<ActionResult>, overrides: Partial<Record<number, string>> = {}) {
	try {
		return await task();
	} catch (err) {
		if (err instanceof CompCubeError) {
			const message =
				overrides[err.status] ??
				(err.status === 401 || err.status === 403 ? 'forbidden' : err.status === 404 ? 'notFound' : err.status === 400 ? 'invalid' : 'failed');

			return fail(err.status, { ok: false, message } satisfies ActionResult);
		}

		if (err instanceof CompCubeNetworkError) {
			return fail(503, { ok: false, message: 'unreachable' } satisfies ActionResult);
		}

		throw err;
	}
}

export function invalid(message = 'invalid') {
	return fail(400, { ok: false, message } satisfies ActionResult);
}

/** "1, 2,3" into [1, 2, 3], null when anything is not a whole number */
export function parseIds(value: FormDataEntryValue | null): number[] | null {
	const parts = String(value ?? '')
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);

	if (!parts.length || parts.some((part) => !/^\d+$/.test(part))) {
		return null;
	}

	return [...new Set(parts.map(Number))];
}
