// Turns DTCG token values into CSS values. Pure functions, so they're easy
// to test; scripts/build-tokens.ts wires them into Style Dictionary.

export type TDimension = { value: number; unit: string };

export type TFluidExtension = {
	'co.alexclapperton.fluid'?: { max: TDimension };
};

// Fluid values grow between these viewport widths (Utopia's defaults).
const minViewport = 320;
const maxViewport = 1440;

const round = (value: number) => Number(value.toFixed(4));

const rem = (px: number) => `${round(px / 16)}rem`;

/** A reference like `{color.red.50}` becomes `var(--color-red-50)`. */
export const toVar = (reference: string) =>
	`var(--${reference.slice(1, -1).replaceAll('.', '-')})`;

export const isReference = (value: unknown): value is string =>
	typeof value === 'string' && /^\{[^}]+\}$/.test(value);

/**
 * A px size that grows with the viewport: `min` at 320px wide, `max` at
 * 1440px. Uses rem, so it still scales with the reader's font size.
 */
export const fluid = (min: number, max: number) => {
	if (min === max) {
		return rem(min);
	}

	const slope = (max - min) / (maxViewport - minViewport);
	const intercept = min - slope * minViewport;

	return `clamp(${rem(min)}, ${rem(intercept)} + ${round(slope * 100)}vw, ${rem(max)})`;
};

export const dimension = (
	{ value, unit }: TDimension,
	extensions?: TFluidExtension,
) => {
	const max = extensions?.['co.alexclapperton.fluid']?.max;

	if (max) {
		return fluid(value, max.value);
	}

	return value === 0 ? '0' : `${value}${unit}`;
};

const isDimension = (value: unknown): value is TDimension =>
	typeof value === 'object' &&
	value !== null &&
	'value' in value &&
	typeof value.value === 'number' &&
	'unit' in value &&
	typeof value.unit === 'string';

const isNumbers = (value: unknown): value is number[] =>
	Array.isArray(value) && value.every((item) => typeof item === 'number');

const isStrings = (value: unknown): value is string[] =>
	Array.isArray(value) && value.every((item) => typeof item === 'string');

const fontFamily = (families: string[]) =>
	families
		.map((family) => (family.includes(' ') ? `'${family}'` : family))
		.join(', ');

/** Any non-composite token value as CSS. References become `var()`. */
export const cssValue = (
	type: string,
	value: unknown,
	extensions?: TFluidExtension,
): string => {
	if (isReference(value)) {
		return toVar(value);
	}

	if (type === 'dimension' && isDimension(value)) {
		return dimension(value, extensions);
	}

	if (type === 'duration' && isDimension(value)) {
		return `${value.value}${value.unit}`;
	}

	if (type === 'cubicBezier' && isNumbers(value)) {
		return `cubic-bezier(${value.join(', ')})`;
	}

	if (type === 'fontFamily' && isStrings(value)) {
		return fontFamily(value);
	}

	if (typeof value === 'object' && value !== null) {
		throw new Error(
			`Can't write a ${type} token as CSS: ${JSON.stringify(value)}`,
		);
	}

	return String(value);
};

const typographyParts = {
	fontFamily: 'font-family',
	fontSize: 'font-size',
	fontWeight: 'font-weight',
	lineHeight: 'line-height',
	letterSpacing: 'letter-spacing',
} as const;

/** A typography token becomes one custom property per part. */
export const typography = (name: string, value: Record<string, unknown>) =>
	Object.entries(typographyParts)
		.filter(([part]) => value[part] !== undefined)
		.map(
			([part, property]) =>
				`--${name}-${property}: ${cssValue('', value[part])};`,
		);

/** One semantic colour in both modes. */
export const lightDark = (light: string, dark: string) =>
	`light-dark(${toVar(light)}, ${toVar(dark)})`;
