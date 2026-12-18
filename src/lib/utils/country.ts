export function getCountryEmoji(code: string): string {
    const codePoints = code
        .split('')
        .map((char: string) => char.charCodeAt(0) + 127397);

    return String.fromCodePoint(...codePoints);
}