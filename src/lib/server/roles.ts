import type { CompCubeClient, Flair, Permission } from '$lib/client';
import type { StaffRole } from '$lib/types';

export type { StaffRole };

export const STAFF_ROLES: StaffRole[] = ['admin', 'pooler', 'moderator', 'dev', 'staging'];

// the api has no "my permissions" endpoint. a user's roles come from their flairs or from
// permissions set directly on the account, and the public contributors list covers both

const TTL_MS = 60_000;

const cache = new Map<string, { ids: Set<string>; at: number }>();

async function holders(client: CompCubeClient, key: string, permission: Permission): Promise<Set<string>> {
	const cacheKey = `${key}:${permission}`;
	const cached = cache.get(cacheKey);

	if (cached && Date.now() - cached.at < TTL_MS) {
		return cached.ids;
	}

	const users = await client.rest.getContributors(permission);
	const ids = new Set(users.map((user) => user.platformId));

	cache.set(cacheKey, { ids, at: Date.now() });

	return ids;
}

/** staff roles of a player, the server still checks every request on its own */
export async function getStaffRoles(client: CompCubeClient, key: string, platformId: string, flairs: Flair[], permissions: string[]): Promise<StaffRole[]> {
	const fromFlairs = new Set(flairs.flatMap((flair) => flair.permissions));
	const fromUser = new Set(permissions);

	const results = await Promise.all(
		STAFF_ROLES.map(async (role) => {
			if (fromFlairs.has(`role:${role}`) || fromUser.has(`role:${role}`)) {
				return role;
			}

			const ids = await holders(client, key, `role:${role}`).catch(() => new Set<string>());

			return ids.has(platformId) ? role : null;
		})
	);

	return results.filter((role): role is StaffRole => role !== null);
}

/** clears cached role lists, used after flairs change */
export function forgetRoles(): void {
	cache.clear();
}
