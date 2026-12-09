import type { DifficultyName, MapCategoryName } from '$lib/client';

export interface Viewer {
	username: string;
	avatarUrl: string | null;
	platformId: string | null;
	// false when beatkhana knows them but the compcube api has no profile yet
	registered: boolean;
	roles: StaffRole[];
}

export type BackgroundVariant = 'home' | 'leaderboard' | 'pool' | 'download' | 'profile' | 'staff' | 'plain';

export type StaffRole = 'admin' | 'pooler' | 'moderator' | 'dev' | 'staging';

export interface PoolMap {
	id: string;
	hash: string;
	key: string | null;
	title: string;
	subTitle: string;
	artist: string;
	mapper: string;
	coverUrl: string | null;
	bpm: number | null;
	difficulty: DifficultyName;
	// the public api does not send categories yet, so this is null for live data
	category: MapCategoryName | null;
	seconds: number | null;
	nps: number | null;
	njs: number | null;
	notes: number | null;
	upvotes: number | null;
	downvotes: number | null;
}
