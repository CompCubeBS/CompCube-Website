import { getContext, setContext } from 'svelte';

import en from './locales/en.json';

// to add a language: copy en.json, translate it, and register it here
export const locales = {
	en
} as const;

export type Locale = keyof typeof locales;
export type Messages = typeof en;

export const defaultLocale: Locale = 'en';

type Join<K, P> = K extends string ? (P extends string ? `${K}.${P}` : never) : never;

// every dotted path that ends in a string, used to type check t('...')
export type MessageKey<T = Messages> = {
	[K in keyof T & string]: T[K] extends string ? K : T[K] extends readonly unknown[] ? never : Join<K, MessageKey<T[K]>>;
}[keyof T & string];

// dotted paths that end in anything, for lists like faq items
export type MessagePath<T = Messages> = {
	[K in keyof T & string]: T[K] extends string ? K : T[K] extends readonly unknown[] ? K : K | Join<K, MessagePath<T[K]>>;
}[keyof T & string];

type PathValue<T, P extends string> = P extends `${infer K}.${infer Rest}`
	? K extends keyof T
		? PathValue<T[K], Rest>
		: never
	: P extends keyof T
		? T[P]
		: never;

export type Params = Record<string, string | number>;

export function isLocale(value: string | null | undefined): value is Locale {
	return Boolean(value && value in locales);
}

/** picks the best supported locale from an accept-language header */
export function matchLocale(header: string | null): Locale {
	if (!header) {
		return defaultLocale;
	}

	const wanted = header
		.split(',')
		.map((part) => part.split(';')[0]?.trim().toLowerCase() ?? '')
		.filter(Boolean);

	for (const tag of wanted) {
		const base = tag.split('-')[0];

		if (isLocale(tag)) {
			return tag;
		}

		if (isLocale(base)) {
			return base;
		}
	}

	return defaultLocale;
}

function lookup(messages: unknown, path: string): unknown {
	let value: unknown = messages;

	for (const part of path.split('.')) {
		if (value && typeof value === 'object' && part in value) {
			value = (value as Record<string, unknown>)[part];
		} else {
			return undefined;
		}
	}

	return value;
}

function format(template: string, params?: Params): string {
	if (!params) {
		return template;
	}

	return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

export interface Translator {
	locale: Locale;
	t: (key: MessageKey, params?: Params) => string;
	tm: <P extends MessagePath>(path: P) => PathValue<Messages, P>;
	number: (value: number, options?: Intl.NumberFormatOptions) => string;
	percent: (value: number) => string;
	date: (value: string | Date) => string;
	relative: (value: string | Date, now?: Date) => string;
}

export function createTranslator(locale: Locale): Translator {
	const messages = locales[locale];
	const fallback = locales[defaultLocale];

	const numberFormat = new Intl.NumberFormat(locale);
	const percentFormat = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
	// utc keeps the server and browser render identical
	const dateFormat = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
	const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

	const t = (key: MessageKey, params?: Params): string => {
		const value = lookup(messages, key) ?? lookup(fallback, key);

		return typeof value === 'string' ? format(value, params) : key;
	};

	const tm = <P extends MessagePath>(path: P): PathValue<Messages, P> => {
		return (lookup(messages, path) ?? lookup(fallback, path)) as PathValue<Messages, P>;
	};

	const relative = (value: string | Date, now = new Date()): string => {
		const seconds = (new Date(value).getTime() - now.getTime()) / 1000;
		const abs = Math.abs(seconds);

		if (abs < 60) {
			return t('time.justNow');
		}

		const units: [Intl.RelativeTimeFormatUnit, number][] = [
			['year', 31_536_000],
			['month', 2_592_000],
			['week', 604_800],
			['day', 86_400],
			['hour', 3_600],
			['minute', 60]
		];

		for (const [unit, size] of units) {
			if (abs >= size) {
				return relativeFormat.format(Math.round(seconds / size), unit);
			}
		}

		return t('time.justNow');
	};

	return {
		locale,
		t,
		tm,
		number: (value, options) => (options ? new Intl.NumberFormat(locale, options).format(value) : numberFormat.format(value)),
		percent: (value) => percentFormat.format(value),
		date: (value) => dateFormat.format(new Date(value)),
		relative
	};
}

const KEY = Symbol('i18n');

export function setI18n(translator: Translator): Translator {
	return setContext(KEY, translator);
}

/** call during component setup, then use t() anywhere in the template */
export function getI18n(): Translator {
	const translator = getContext<Translator | undefined>(KEY);

	if (!translator) {
		return createTranslator(defaultLocale);
	}

	return translator;
}
