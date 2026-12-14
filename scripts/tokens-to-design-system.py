"""Reads the repo's DTCG tokens, checks contrast, and writes the Claude Design system's tokens.json."""
import json, os, sys

ROOT, OUT = sys.argv[1], sys.argv[2]
T = os.path.join(ROOT, 'tokens')
load = lambda rel: json.load(open(os.path.join(T, rel)))

def flat(tree, prefix=()):
	for k, v in tree.items():
		if isinstance(v, dict) and '$value' in v:
			yield prefix + (k,), v
		elif isinstance(v, dict):
			yield from flat(v, prefix + (k,))

g_color = dict(flat(load('global/color.json')))
light = dict(flat(load('semantic/color.light.json')))
dark = dict(flat(load('semantic/color.dark.json')))
assert light.keys() == dark.keys(), 'light and dark must define the same names'

def resolve(ref):
	path = tuple(ref.strip('{}').split('.'))
	return g_color[path]['$value']

def lum(h):
	h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
	c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
	return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
	x, y = sorted([lum(a), lum(b)], reverse=True)
	return (x + 0.05) / (y + 0.05)

checks = [
	('text.default', 'surface.page', 4.5), ('text.default', 'surface.raised', 4.5),
	('text.muted', 'surface.page', 4.5), ('text.muted', 'surface.raised', 4.5),
	('text.accent', 'surface.page', 4.5), ('text.accent', 'surface.raised', 4.5),
	('text.on-accent', 'surface.accent', 4.5), ('text.on-accent', 'surface.accent-hover', 4.5),
	('border.strong', 'surface.page', 3), ('focus.ring', 'surface.page', 3), ('focus.ring', 'surface.raised', 3),
]
failed = False
report = []
for mode, sem in (('light', light), ('dark', dark)):
	val = lambda n: resolve(sem[('color',) + tuple(n.split('.'))]['$value'])
	for fg, bg, target in checks:
		r = ratio(val(fg), val(bg))
		ok = r >= target
		failed |= not ok
		report.append(f'{mode:5} {fg:20} on {bg:22} {r:5.2f}:1  {"ok" if ok else "FAIL"} (>= {target})')
print('\n'.join(report))

# ---------- tokens.json for the design system ----------
dash = lambda path: '-'.join(path)
colors = []
for path, t in g_color.items():
	colors.append({'name': dash(path), 'value': t['$value'], 'usage': 'Global palette. Never used directly in components: reach it through a semantic token.'})
for path, t in light.items():
	colors.append({'name': dash(path),
		'value': {'light': '{' + dash(t['$value'].strip('{}').split('.')) + '}',
			'dark': '{' + dash(dark[path]['$value'].strip('{}').split('.')) + '}'},
		'usage': t.get('$description', '')})

font = load('global/font.json')['font']
fsize = {k: v for k, v in font['size'].items()}
typo = load('semantic/typography.json')['text']
ref = lambda r: tuple(r.strip('{}').split('.'))
def get(tree, path):
	for p in path: tree = tree[p]
	return tree

def style(name, t, token):
	v = t['$value']
	size = get(font, ref(v['fontSize'])[1:])
	mn, mx = size['$value']['value'], size['$extensions']['co.alexclapperton.fluid']['max']['value']
	ls = get(font, ref(v['letterSpacing'])[1:])['$value']['value']
	return {
		'name': name,
		'fontSize': f'{mx}px',
		'lineHeight': get(font, ref(v['lineHeight'])[1:])['$value'],
		'fontWeight': get(font, ref(v['fontWeight'])[1:])['$value'],
		'letterSpacing': f'{ls}em',
		'family': ref(v['fontFamily'])[-1],
		'usage': f"{t.get('$description', '')} Fluid: {mn}px at 320px wide to {mx}px at 1440px. Token: {token}.",
		'sample': 'Alex Clapperton, frontend developer' if name in ('primary-800', 'primary-700', 'primary-600', 'primary-500') else 'Quick, accessible and kind to read: 0123456789',
	}

groups = [
	{'name': 'Primary · Inter', 'family': 'sans', 'styles': [style(f'primary-{n}', typo['primary'][n], f'text.primary.{n}') for n in ('800', '700', '600', '500', '400', '300', '200', '100')]},
	{'name': 'Secondary · JetBrains Mono', 'family': 'mono', 'styles': [style(f'secondary-{n}', typo['secondary'][n], f'text.secondary.{n}') for n in ('200', '100')]},
]

def fluid_entry(name, t, usage):
	mn = t['$value']['value']; ext = t.get('$extensions', {}).get('co.alexclapperton.fluid')
	mx = ext['max']['value'] if ext else mn
	u = usage + (f' Fluid: {mn}px to {mx}px.' if ext else '')
	return {'name': name, 'value': f"{mx}px", 'usage': u.strip()}

space = load('global/space.json')['space']
layout = load('semantic/layout.json')
spacing = [fluid_entry('space-' + k, v, 'Global spacing step.') for k, v in space.items()]
spacing += [fluid_entry('space-' + k, v, v.get('$description', '')) for k, v in layout['space'].items()]

shape = load('global/shape.json')
radius = [{'name': 'radius-' + k, 'value': f"{v['$value']['value']}px", 'usage': v.get('$description', 'Global radius step.')} for k, v in shape['radius'].items()]
radius += [{'name': 'radius-control', 'value': '{radius-200}'.replace('{radius-200}', '8px'), 'usage': 'Buttons and inputs (radius.200).'},
	{'name': 'radius-card', 'value': '12px', 'usage': 'Cards and images (radius.300).'}]

size = [
	{'name': 'size-measure', 'value': '65ch', 'usage': 'Longest line of running text.'},
	{'name': 'size-content', 'value': '1120px', 'usage': 'Widest the content column gets.'},
	{'name': 'size-target', 'value': '44px', 'usage': 'Minimum touch target.'},
	{'name': 'border-width-100', 'value': '1px', 'usage': 'Hairlines.'},
	{'name': 'border-width-200', 'value': '2px', 'usage': 'Control borders.'},
	{'name': 'focus-width', 'value': '3px', 'usage': 'Focus outline width (border.width.300).'},
	{'name': 'focus-offset', 'value': '3px', 'usage': 'Gap between an element and its focus outline.'},
]

out = {
	'name': 'alexclapperton.co.uk', 'version': 1,
	'meta': {'source': 'DTCG JSON in the alexclapperton.co.uk repo (tokens/), converted. Edit the repo, not this file.'},
	'color': {'themes': [{'id': 'light', 'name': 'Light'}, {'id': 'dark', 'name': 'Dark'}], 'tokens': colors},
	'type': {
		'fonts': [],
		'families': {'sans': 'Inter, system-ui, sans-serif', 'mono': '"JetBrains Mono", ui-monospace, Menlo, monospace'},
		'groups': groups,
	},
	'spacing': {'tokens': spacing},
	'radius': {'tokens': radius},
	'size': {'note': 'Sizes, borders and focus.', 'tokens': size},
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), indent='\t', ensure_ascii=False)
print('wrote', OUT, len(colors), 'colours')
sys.exit(1 if failed else 0)
