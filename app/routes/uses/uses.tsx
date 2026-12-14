import type { Route } from './+types/uses';

export const meta: Route.MetaFunction = () => [
	{ title: 'Uses, Alex Clapperton' },
	{
		name: 'description',
		content: 'The kit, apps and tools Alex Clapperton uses every day.',
	},
];

const Uses = () => (
	<main>
		<h1>Uses</h1>
	</main>
);

export default Uses;
