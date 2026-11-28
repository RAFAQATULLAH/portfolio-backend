# Public API

Base URL: `http://localhost:4000/api`. All routes are public and return `{ "data": ..., "error": ... }`.

Copy .env.example to .env, replace the placeholders with your Supabase, Resend, and frontend settings, then run migrations 001_init.sql, 002_page_views.sql, and 003_admin_stats.sql in order.

## Examples

```sh
curl 'http://localhost:4000/api/projects?page=1&limit=10&featured=true&tag=TypeScript'
curl 'http://localhost:4000/api/projects/northstar-analytics'
curl 'http://localhost:4000/api/skills'
curl 'http://localhost:4000/api/experience'
curl 'http://localhost:4000/api/education'
curl 'http://localhost:4000/api/testimonials'
curl 'http://localhost:4000/api/blog?page=1&limit=10&tag=Frontend'
curl 'http://localhost:4000/api/blog/accessible-interfaces-by-default'
curl 'http://localhost:4000/api/profile'

curl -X POST 'http://localhost:4000/api/contact' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Sam Visitor","email":"sam@example.com","subject":"Project inquiry","message":"I would like to discuss a project.","website":""}'

curl -X POST 'http://localhost:4000/api/analytics/pageview' \
  -H 'Content-Type: application/json' \
  -d '{"path":"/projects/northstar-analytics","referrer":"https://example.com/"}'
```

The `website` contact field is a honeypot and should stay empty. Contact submissions are limited to five per IP per hour; page views are limited to thirty per IP per minute. GET responses use an in-memory 60-second TTL cache.

