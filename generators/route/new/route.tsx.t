---
to: app/routes/<%= name %>/<%= name %>.tsx
---
<% const Name = h.changeCase.pascal(name) -%>
import type { Route } from './+types/<%= name %>';

import styles from './<%= name %>.module.css';

export const meta: Route.MetaFunction = () => [
	{ title: '<%= h.changeCase.sentence(name) %>, Alex Clapperton' },
];

const <%= Name %> = () => (
	<main className={styles.page}>
		<h1><%= h.changeCase.sentence(name) %></h1>
	</main>
);

export default <%= Name %>;
