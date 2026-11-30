import type { UserProfileFull } from '$lib/client';

import { site } from '$lib/config/site';

export type ProfileLinkKind = 'scoresaber' | 'beatleader' | 'steam' | 'beatkhana';

export interface ProfileLink {
	kind: ProfileLinkKind;
	url: string;
}

// steam ids are 17 digit numbers starting with 7656119
const STEAM_ID = /^7656119\d{10}$/;

/** external profiles we can build from the ids the api gives us */
export function profileLinks(profile: Pick<UserProfileFull, 'platformId' | 'beatKhanaId'>): ProfileLink[] {
	const links: ProfileLink[] = [];
	const id = profile.platformId;

	if (/^\d+$/.test(id)) {
		links.push({ kind: 'scoresaber', url: `https://scoresaber.com/u/${id}` });
		links.push({ kind: 'beatleader', url: `https://beatleader.xyz/u/${id}` });
	}

	if (STEAM_ID.test(id)) {
		links.push({ kind: 'steam', url: `https://steamcommunity.com/profiles/${id}` });
	}

	if (profile.beatKhanaId) {
		links.push({ kind: 'beatkhana', url: `${site.beatKhanaUrl}/users/${encodeURIComponent(profile.beatKhanaId)}` });
	}

	return links;
}
