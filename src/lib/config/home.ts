export interface CardMedia {
	image?: string;
	gif?: string;
}

// image is shown by default, gif is what is shown on hover
export const homeCardMedia: Record<'leaderboard' | 'pool' | 'download', CardMedia> = {
	leaderboard: {
		// image: '/images/home/leaderboard.webp',
		// gif: '/images/home/leaderboard.gif'
	},
	pool: {
		// image: '/images/home/pool.webp',
		// gif: '/images/home/pool.gif'
	},
	download: {
		// image: '/images/home/download.webp',
		// gif: '/images/home/download.gif'
	}
};
