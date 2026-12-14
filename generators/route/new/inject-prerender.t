---
inject: true
to: react-router.config.ts
before: "^\\];"
skip_if: "'/<%= name %>'"
---
	'/<%= name %>',