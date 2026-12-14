import { describe, expect, it } from 'vite-plus/test';

import { cssValue, fluid, lightDark, typography } from './format.ts';

describe('fluid', () => {
	it('grows from min at 320px to max at 1440px', () => {
		// 16px to 18px: 2px over 1120px is 0.1786vw, starting from 15.43px.
		expect(fluid(16, 18)).toBe('clamp(1rem, 0.9643rem + 0.1786vw, 1.125rem)');
	});

	it('is a plain rem value when min and max match', () => {
		expect(fluid(16, 16)).toBe('1rem');
	});
});

describe('cssValue', () => {
	it('turns a reference into a custom property', () => {
		expect(cssValue('color', '{color.red.700}')).toBe('var(--color-red-700)');
	});

	it('keeps a fixed dimension in its own unit', () => {
		expect(cssValue('dimension', { value: 3, unit: 'px' })).toBe('3px');
	});

	it('makes a dimension with a fluid max into a clamp', () => {
		const extensions = {
			'co.alexclapperton.fluid': { max: { value: 18, unit: 'px' } },
		};

		expect(
			cssValue('dimension', { value: 16, unit: 'px' }, extensions),
		).toMatch(/^clamp\(1rem, .+, 1\.125rem\)$/);
	});

	it('quotes font family names that have spaces', () => {
		expect(cssValue('fontFamily', ['JetBrains Mono', 'monospace'])).toBe(
			"'JetBrains Mono', monospace",
		);
	});

	it('writes a cubic bezier', () => {
		expect(cssValue('cubicBezier', [0.2, 0, 0, 1])).toBe(
			'cubic-bezier(0.2, 0, 0, 1)',
		);
	});
});

describe('typography', () => {
	it('splits a type style into one property per part', () => {
		expect(
			typography('text-primary-200', {
				fontSize: '{font.size.200}',
				lineHeight: '{font.line-height.relaxed}',
			}),
		).toEqual([
			'--text-primary-200-font-size: var(--font-size-200);',
			'--text-primary-200-line-height: var(--font-line-height-relaxed);',
		]);
	});
});

describe('lightDark', () => {
	it('pairs the two modes in one value', () => {
		expect(lightDark('{color.red.50}', '{color.plum.900}')).toBe(
			'light-dark(var(--color-red-50), var(--color-plum-900))',
		);
	});
});
