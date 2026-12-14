// npm run new:r -- --name now    -> app/routes/now/, served at /now
module.exports = {
	prompt: async ({ prompter, args }) => {
		const name =
			args.name ??
			(
				await prompter.prompt({
					type: 'input',
					name: 'name',
					message: 'Route name, in kebab-case. It becomes the URL (now):',
				})
			).name;

		return { name };
	},
};
