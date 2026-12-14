---
to: <%= folder %>/<%= name %>.tsx
---
<% const Name = h.changeCase.pascal(name) -%>
import type { FC, ReactNode } from 'react';

import styles from './<%= name %>.module.css';

export type T<%= Name %>Props = {
	children: ReactNode;
};

export const <%= Name %>: FC<T<%= Name %>Props> = ({ children }) => (
	<div className={styles.root}>{children}</div>
);
