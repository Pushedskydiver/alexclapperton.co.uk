import type { Route } from './+types/home';

import styles from './home.module.css';

export const meta: Route.MetaFunction = () => [
	{ title: 'Alex Clapperton, Frontend Developer' },
	{
		name: 'description',
		content:
			'Alex Clapperton builds websites that are quick, accessible and kind to read.',
	},
];

const Home = () => (
	<main className={styles.page}>
		<h1>Alex Clapperton</h1>
	</main>
);

export default Home;
