---
inject: true
to: app/routes.ts
before: "^\\] satisfies RouteConfig;"
skip_if: "routes/<%= name %>/"
---
	route('<%= name %>', 'routes/<%= name %>/<%= name %>.tsx'),