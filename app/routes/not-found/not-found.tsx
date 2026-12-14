import type { Route } from './+types/not-found';

export const meta = (() => [
	{ title: 'Page not found, Alex Clapperton' },
	{ name: 'robots', content: 'noindex' },
]) satisfies Route.MetaFunction;

const NotFound = () => (
	<main>
		<h1>You've crawled off the course.</h1>
		<p>
			<a href="/">Back to the start</a>
		</p>
	</main>
);

export default NotFound;
