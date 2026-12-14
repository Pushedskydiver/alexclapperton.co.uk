// npm run new:c -- --name site-header             -> app/components/site-header/
// npm run new:c -- --name hero --route home       -> app/routes/home/components/hero/
// Leave the flags off and it asks.
module.exports = {
	prompt: async ({ prompter, args }) => {
		const ask = async (name, message) =>
			(await prompter.prompt({ type: 'input', name, message }))[name];

		const name =
			args.name ??
			(await ask('name', 'Component name, in kebab-case (site-header):'));

		// Given --name but no --route, it's a shared component: don't ask.
		const route =
			args.route ??
			(args.name
				? ''
				: await ask(
						'route',
						'Only for one route? Its folder name, or leave empty:',
					));

		const folder = route
			? `app/routes/${route}/components/${name}`
			: `app/components/${name}`;
		const toApp = route ? '../../../..' : '../..';

		return { name, route, folder, toApp };
	},
};
