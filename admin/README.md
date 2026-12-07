# Trigr admin

A local-only Next.js app for managing the triggers and actions people can pick in the workflow editor. It has no login, so it only listens on `127.0.0.1` and should never be deployed.

## Setup

```bash
cp .env.example .env   # set DATABASE_URL to the same database the server uses
npm install
npm run dev            # http://127.0.0.1:4100
```

## What it does

- Lists every action and trigger with its icon, ID and how many workflow steps use it.
- Adds, edits and deletes them. Names must be PascalCase and unique; IDs are lowercase with dashes and can't change after creation.
- Refuses to delete anything a workflow still uses.
- Flags names the worker has no code for, and offers one-click buttons for supported ones that aren't in the database yet.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server on 127.0.0.1:4100 |
| `npm run build` / `npm start` | Production build and server, also on 127.0.0.1:4100 |
| `npm run typecheck` | Generates Prisma and route types, then runs `tsc` |
| `npm run lint` | ESLint |

## Layout

```
app/
  [kind]/page.tsx   Actions and Triggers pages
  actions.ts        Server Actions: saveItem, removeItem
  not-found.tsx
components/          AdminHeader, ItemList, ItemRow, ItemForm, DeleteButton, AppIcon, Notice, ui/
lib/
  catalog.ts        kinds and the integrations the worker supports
  validation.ts     name, ID and icon URL rules
  store.ts          database queries (server only)
  db.ts             Prisma client (server only)
prisma/schema.prisma  copy of the shared schema
```

When the worker gets a new integration, add it to `SUPPORTED` in `lib/catalog.ts` so the admin stops flagging it.
