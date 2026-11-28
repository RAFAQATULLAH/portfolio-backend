# Shared package

`@portfolio/shared` is the source of truth for validation schemas, inferred API types, and generated Supabase database types.

From the repository root, set `SUPABASE_PROJECT_ID` and run:

```sh
npm run gen:types --workspace @portfolio/shared
```

This invokes `supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" --schema public` and writes the result to `src/database.types.ts`. Install the Supabase CLI first if it is not available in your environment.

Build the ESM package and declaration files with `npm run build --workspace @portfolio/shared`.

Both `@portfolio/server` and `@portfolio/client` depend on this workspace package and import from `@portfolio/shared`.
