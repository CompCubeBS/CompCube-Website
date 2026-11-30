export interface GameVersion {
	version: string;
	// optional direct link, falls back to the releases page
	downloadUrl?: string;
}

// preferably these would be provided by the server along with url-s
export const gameVersions: GameVersion[] = [
	{ version: '1.40.8' },
	{ version: '1.39.1' }
];

export const dependencies: string[] = [
	'BSIPA',
	'BeatSaberMarkupLanguage',
	'SiraUtil',
	'SongCore',
	'BeatSaverSharp',
	'protobuf-net'
];
