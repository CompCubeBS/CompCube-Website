// reads beatkhana token claims for display only, the api does the real verification

export interface TokenClaims {
	username?: string;
	global_name?: string;
	avatarUrl?: string;
	platformId?: string;
	guid?: string;
	exp?: number;
}

function decodeSegment(segment: string): string {
	const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
	const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);

	// atob gives latin1, this turns it back into utf8 so names with accents survive
	return decodeURIComponent(
		Array.from(atob(padded), (char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0')).join('')
	);
}

export function readClaims(token: string): TokenClaims | null {
	const payload = token.split('.')[1];

	if (!payload) {
		return null;
	}

	try {
		return JSON.parse(decodeSegment(payload)) as TokenClaims;
	} catch {
		return null;
	}
}

/** true when the token expires within the margin, tokens without an expiry are trusted */
export function tokenExpiresSoon(token: string, marginSeconds = 60): boolean {
	const exp = readClaims(token)?.exp;

	if (typeof exp !== 'number') {
		return false;
	}

	return exp * 1000 - Date.now() < marginSeconds * 1000;
}
