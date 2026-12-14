import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';

// Every pair the design relies on, checked against WCAG 2.2 on the real
// token values, in both colour modes. Change a colour and this tells you.

type TTree = { [key: string]: TTree | string };

const read = (path: string) =>
	JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as TTree;

const global = read('./global/color.json');
const modes = {
	light: read('./semantic/color.light.json'),
	dark: read('./semantic/color.dark.json'),
};

const lookup = (tree: TTree, path: string) => {
	const token = path
		.split('.')
		.reduce<TTree | string | undefined>(
			(node, key) => (typeof node === 'object' ? node[key] : undefined),
			tree,
		);

	if (typeof token !== 'object' || typeof token.$value !== 'string') {
		throw new Error(`No token at ${path}`);
	}

	return token.$value;
};

/** A semantic name like `text.default` to its hex in one mode. */
const hex = (mode: TTree, name: string) => {
	const reference = lookup(mode, `color.${name}`);
	return lookup(global, reference.slice(1, -1));
};

const luminance = (color: string) => {
	const [r, g, b] = [1, 3, 5].map((start) => {
		const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045
			? channel / 12.92
			: ((channel + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];

	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
	const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
		number,
		number,
	];
	return (light + 0.05) / (dark + 0.05);
};

const pairs = [
	['text.default', 'surface.page', 4.5],
	['text.default', 'surface.raised', 4.5],
	['text.muted', 'surface.page', 4.5],
	['text.muted', 'surface.raised', 4.5],
	['text.accent', 'surface.page', 4.5],
	['text.accent', 'surface.raised', 4.5],
	['text.on-accent', 'surface.accent', 4.5],
	['text.on-accent', 'surface.accent-hover', 4.5],
	['border.strong', 'surface.page', 3],
	['focus.ring', 'surface.page', 3],
	['focus.ring', 'surface.raised', 3],
] as const;

describe('contrast', () => {
	it('measures black on white as 21:1', () => {
		expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
	});

	describe.each(Object.entries(modes))('%s mode', (_, mode) => {
		it.each(pairs)('%s on %s meets %s:1', (foreground, background, min) => {
			expect(
				contrast(hex(mode, foreground), hex(mode, background)),
			).toBeGreaterThanOrEqual(min);
		});
	});
});
