import type { Route } from './+types/root';
import type { ReactNode } from 'react';

import { Links, Meta, Outlet, Scripts, useMatches } from 'react-router';

import './styles/global.css';

export type THandle = {
	/** Ship React to the browser for this route. Off by default: see spec §3. */
	hydrate?: boolean;
};

export const links: Route.LinksFunction = () => [
	{ rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
	{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

const wantsHydration = (handle: unknown) =>
	typeof handle === 'object' &&
	handle !== null &&
	'hydrate' in handle &&
	handle.hydrate === true;

const useHydrate = () =>
	useMatches().some((match) => wantsHydration(match.handle));

export const Layout = ({ children }: { children: ReactNode }) => {
	const hydrate = useHydrate();

	return (
		<html lang="en-GB">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<meta name="color-scheme" content="light dark" />
				<Meta />
				<Links />
			</head>
			<body>
				{children}
				{hydrate ? <Scripts /> : null}
			</body>
		</html>
	);
};

const App = () => <Outlet />;

export default App;
