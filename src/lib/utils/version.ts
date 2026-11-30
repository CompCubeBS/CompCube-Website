function parts(version: string): number[] {
	return version
		.replace(/^v/i, '')
		.split(/[.+-]/)
		.slice(0, 3)
		.map((part) => Number.parseInt(part, 10) || 0);
}

export function compareVersions(a: string, b: string): number {
	const left = parts(a);
	const right = parts(b);

	for (let i = 0; i < 3; i++) {
		const diff = (left[i] ?? 0) - (right[i] ?? 0);

		if (diff !== 0) {
			return diff;
		}
	}

	return 0;
}

/** the highest version in a list, or undefined when it is empty */
export function latestVersion(versions: string[] | undefined | null): string | undefined {
	return versions?.length ? [...versions].sort(compareVersions).at(-1) : undefined;
}
