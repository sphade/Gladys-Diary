---
name: "better-auth"
displayName: "Better Auth"
description: "Complete guide for integrating better-auth into any project. Covers server setup, client configuration, framework integrations (SvelteKit, Next.js, Nuxt, etc.), database adapters, plugins, and troubleshooting."
keywords: ["better-auth", "authentication", "session", "sign-in", "sign-up"]
author: "Gladys Diary"
---

# Better Auth

## Overview

Better Auth is a framework-agnostic, TypeScript-first authentication library. It handles sign-up, sign-in, sessions, email/password auth, social OAuth providers, and more out of the box. It uses a plugin architecture for advanced features like two-factor auth, magic links, passkeys, and admin tools.

Key traits:
- Works with any framework (SvelteKit, Next.js, Nuxt, Astro, Hono, etc.)
- Database-agnostic with built-in adapters for Drizzle, Prisma, Kysely, and raw SQL (PostgreSQL, MySQL, SQLite)
- Plugin ecosystem for extending functionality without bloat
- TypeScript-first with full type inference

Official docs: https://www.better-auth.com/docs

## Onboarding

### Prerequisites

- Node.js 18+ or Bun
- A database (PostgreSQL, MySQL, or SQLite)
- A web framework (SvelteKit, Next.js, Nuxt, Astro, etc.)

### Installation

```bash
# npm
npm install better-auth

# bun
bun add better-auth

# pnpm
pnpm add better-auth
```

If using a separate client and server setup, install in both.

### Environment Variables

Create a `.env` file with:

```env
# Required: secret for encryption/hashing (min 32 chars)
# Generate with: openssl rand -base64 32
BETTER_AUTH_SECRET=your-secret-here

# Required: base URL of your app
BETTER_AUTH_URL=http://localhost:5173
```

The secret must be at least 32 characters with high entropy. In production, better-auth will throw an error if no secret is set.

### Create the Auth Instance

Create `auth.ts` in one of these locations: project root, `lib/`, `utils/`, or nested under `src/`, `app/`, or `server/` (e.g., `src/lib/server/auth.ts`).

Export the instance as `auth` or as a default export.

```typescript
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  // config goes here
});
```

### Configure Database

Better Auth needs a database. You can use a direct connection or an ORM adapter.

#### Direct Database Connection

```typescript
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  database: {
    dialect: "postgres", // or "mysql" or "sqlite"
    type: "postgres",
  },
});
```

#### Drizzle ORM Adapter

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db"; // your drizzle instance

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }), // "pg" | "mysql" | "sqlite"
});
```

#### Prisma Adapter

```typescript
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
});
```

### Create Database Tables

Better Auth provides a CLI to generate and run migrations:

```bash
# Generate migration files or ORM schema
npx @better-auth/cli generate

# Apply migrations directly (Kysely adapter only)
npx @better-auth/cli migrate
```

For Drizzle, you can generate the auth schema into a file:

```bash
npx @better-auth/cli generate --config src/lib/server/auth.ts --output src/lib/server/db/auth.schema.ts --yes
```

### Enable Email & Password Auth

```typescript
export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
});
```

### Mount the Handler

Create a catch-all route handler at `/api/auth/*` (or your custom base path) in your framework. See the Framework Integrations section below for framework-specific instructions.

### Create the Client

```typescript
import { createAuthClient } from "better-auth/svelte"; // or /react, /vue, /solid, /client

export const authClient = createAuthClient({
  // baseURL is optional if auth server is on the same domain
});
```

You can also destructure specific methods:

```typescript
export const { signIn, signUp, useSession } = createAuthClient();
```

## Common Workflows

### Sign Up (Client-Side)

```typescript
const { data, error } = await authClient.signUp.email({
  email: "[email]",
  password: "[password]", // min 8 chars by default
  name: "[name]",
  callbackURL: "/dashboard", // optional redirect after email verification
}, {
  onSuccess: (ctx) => { /* redirect */ },
  onError: (ctx) => { alert(ctx.error.message); },
});
```

By default, users are auto-signed-in after sign-up. Disable with `autoSignIn: false` in server config.

### Sign In (Client-Side)

```typescript
const { data, error } = await authClient.signIn.email({
  email: "[email]",
  password: "[password]",
  callbackURL: "/dashboard",
  rememberMe: true, // default: true
});
```

### Sign Out

```typescript
await authClient.signOut({
  fetchOptions: {
    onSuccess: () => {
      // redirect to login
    },
  },
});
```

### Get Session (Client-Side)

Using the reactive hook (recommended for UI):

```typescript
const session = authClient.useSession();
// In Svelte: $session.data?.user
```

Or imperatively:

```typescript
const { data: session, error } = await authClient.getSession();
```

### Get Session (Server-Side)

```typescript
import { auth } from "./auth";

const session = await auth.api.getSession({
  headers: request.headers,
});
// session.user, session.session
```

### Sign In (Server-Side)

```typescript
const response = await auth.api.signInEmail({
  body: { email: "[email]", password: "[password]" },
  asResponse: true, // returns Response object for cookie handling
});
```

### Social Sign-In

Server config:

```typescript
export const auth = betterAuth({
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
});
```

Client usage:

```typescript
await authClient.signIn.social({
  provider: "github", // or "google", "apple", "discord", etc.
  callbackURL: "/dashboard",
  errorCallbackURL: "/error",
});
```

## Framework Integrations

### SvelteKit

#### Server Hook (`hooks.server.ts`)

```typescript
import { auth } from "$lib/server/auth";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { building } from "$app/environment";

export async function handle({ event, resolve }) {
  // Populate event.locals with session data
  const session = await auth.api.getSession({
    headers: event.request.headers,
  });

  if (session) {
    event.locals.session = session.session;
    event.locals.user = session.user;
  }

  return svelteKitHandler({ event, resolve, auth, building });
}
```

The `svelteKitHandler` does NOT auto-populate `event.locals` — you must do it yourself as shown above.

#### Server Action Cookies (sveltekitCookies plugin)

When calling `signInEmail` or `signUpEmail` from a SvelteKit server action, cookies won't be set automatically. Use the `sveltekitCookies` plugin:

```typescript
import { betterAuth } from "better-auth";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { getRequestEvent } from "$app/server"; // requires SvelteKit 2.20.0+

export const auth = betterAuth({
  // ...config
  plugins: [sveltekitCookies(getRequestEvent)], // must be LAST plugin in array
});
```

#### Client (`auth-client.ts`)

```typescript
import { createAuthClient } from "better-auth/svelte"; // import from better-auth/svelte

export const authClient = createAuthClient();
```

#### Type Declarations (`app.d.ts`)

```typescript
import type { User, Session } from "better-auth";

declare global {
  namespace App {
    interface Locals {
      user?: User;
      session?: Session;
    }
  }
}

export {};
```

#### Svelte Component Usage

```svelte
<script lang="ts">
  import { authClient } from "$lib/auth-client";
  const session = authClient.useSession();
</script>

{#if $session.data}
  <p>{$session.data.user.name}</p>
  <button onclick={() => authClient.signOut()}>Sign Out</button>
{:else}
  <p>Not signed in</p>
{/if}
```

#### Protecting Routes (Layout Server)

```typescript
// +layout.server.ts
import type { LayoutServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";

export const load: LayoutServerLoad = async ({ locals }) => {
  if (!locals.user) {
    throw redirect(302, "/login");
  }
  return {
    user: locals.user,
  };
};
```

### Next.js

Mount the handler in `app/api/auth/[...all]/route.ts`:

```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
```

Client: import from `better-auth/react`.

### Nuxt

Mount in `server/api/auth/[...all].ts`:

```typescript
import { auth } from "~/lib/auth";
import { toH3Handler } from "better-auth/h3";

export default toH3Handler(auth);
```

Client: import from `better-auth/vue`.

### Astro / Hono / Express

Better Auth supports any framework with standard `Request`/`Response` objects. See the official docs for framework-specific handler helpers.

## Configuration Reference

### Core Options

```typescript
export const auth = betterAuth({
  appName: "My App",                    // app name
  baseURL: "https://example.com",       // app URL (or BETTER_AUTH_URL env var)
  basePath: "/api/auth",                // auth route prefix (default: /api/auth)
  secret: "your-secret",               // or BETTER_AUTH_SECRET env var
  database: { /* ... */ },              // database config or adapter
  trustedOrigins: ["http://localhost:5173"], // allowed origins
});
```

### Email & Password Options

```typescript
emailAndPassword: {
  enabled: true,
  disableSignUp: false,           // disable registration
  requireEmailVerification: true, // require verified email for sessions
  minPasswordLength: 8,           // default: 8
  maxPasswordLength: 128,         // default: 128
  autoSignIn: true,               // auto sign-in after sign-up
  sendResetPassword: async ({ user, url, token }) => {
    // send password reset email
  },
  resetPasswordTokenExpiresIn: 3600, // 1 hour
}
```

### Email Verification

```typescript
emailVerification: {
  sendVerificationEmail: async ({ user, url, token }) => {
    // send verification email
  },
  sendOnSignUp: true,
  autoSignInAfterVerification: true,
  expiresIn: 3600, // 1 hour
}
```

### Session Options

```typescript
session: {
  expiresIn: 604800,    // 7 days (seconds)
  updateAge: 86400,     // refresh every 1 day
  cookieCache: {
    enabled: true,
    maxAge: 300,         // 5 minutes
  },
}
```

### Rate Limiting

```typescript
rateLimit: {
  enabled: true,        // true in prod, false in dev by default
  window: 10,           // seconds
  max: 100,             // max requests per window
  storage: "memory",    // "memory" | "database" | "secondary-storage"
}
```

### Account Linking

```typescript
account: {
  accountLinking: {
    enabled: true,
    trustedProviders: ["google", "github", "email-password"],
    allowDifferentEmails: false,
  },
}
```

## Plugins

Better Auth has a plugin system for both server and client. Plugins extend functionality without modifying core behavior.

### Adding Plugins

Server:

```typescript
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [twoFactor()],
});
```

Client:

```typescript
import { createAuthClient } from "better-auth/svelte";
import { twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    twoFactorClient({
      twoFactorPage: "/two-factor",
    }),
  ],
});
```

After adding a plugin, run migrations to create any required tables:

```bash
npx @better-auth/cli generate
npx @better-auth/cli migrate
```

### Built-in Plugins

| Plugin | Server Import | Client Import | Purpose |
|--------|--------------|---------------|---------|
| Two Factor | `twoFactor()` from `better-auth/plugins` | `twoFactorClient()` from `better-auth/client/plugins` | TOTP-based 2FA |
| Magic Link | `magicLink()` from `better-auth/plugins` | `magicLinkClient()` from `better-auth/client/plugins` | Passwordless email login |
| Email OTP | `emailOTP()` from `better-auth/plugins` | `emailOTPClient()` from `better-auth/client/plugins` | One-time password via email |
| Passkey | `passkey()` from `better-auth/plugins` | `passkeyClient()` from `better-auth/client/plugins` | WebAuthn passkeys |
| Username | `username()` from `better-auth/plugins` | `usernameClient()` from `better-auth/client/plugins` | Username-based auth |
| Admin | `admin()` from `better-auth/plugins` | `adminClient()` from `better-auth/client/plugins` | User management, roles, banning |
| Organization | `organization()` from `better-auth/plugins` | `organizationClient()` from `better-auth/client/plugins` | Multi-tenant orgs |
| API Key | `apiKey()` from `better-auth/plugins` | `apiKeyClient()` from `better-auth/client/plugins` | API key authentication |
| SvelteKit Cookies | `sveltekitCookies()` from `better-auth/svelte-kit` | N/A | Cookie handling in SvelteKit server actions |

### Custom Plugins

Server plugin skeleton:

```typescript
import type { BetterAuthPlugin } from "better-auth";
import { createAuthEndpoint } from "better-auth/api";

export const myPlugin = () => {
  return {
    id: "my-plugin",
    schema: {
      myTable: {
        fields: {
          name: { type: "string" },
          userId: {
            type: "string",
            references: { model: "user", field: "id", onDelete: "cascade" },
          },
        },
      },
    },
    endpoints: {
      getMyData: createAuthEndpoint("/my-plugin/data", {
        method: "GET",
      }, async (ctx) => {
        return ctx.json({ message: "hello" });
      }),
    },
  } satisfies BetterAuthPlugin;
};
```

Client plugin skeleton:

```typescript
import type { BetterAuthClientPlugin } from "better-auth/client";
import type { myPlugin } from "./my-plugin";

export const myPluginClient = () => {
  return {
    id: "my-plugin",
    $InferServerPlugin: {} as ReturnType<typeof myPlugin>,
  } satisfies BetterAuthClientPlugin;
};
```

## Database Hooks

Run custom logic before/after database operations:

```typescript
export const auth = betterAuth({
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return { data: { ...user, customField: "value" } };
        },
        after: async (user) => {
          // send welcome email, create default data, etc.
        },
      },
    },
  },
});
```

## CLI Reference

```bash
# Generate ORM schema or SQL migration
npx @better-auth/cli generate

# Generate with specific config and output
npx @better-auth/cli generate --config src/lib/server/auth.ts --output src/lib/server/db/auth.schema.ts --yes

# Apply migrations directly (Kysely only)
npx @better-auth/cli migrate
```

## Troubleshooting

### "BETTER_AUTH_SECRET is not set"

Set `BETTER_AUTH_SECRET` in your `.env` file. Must be at least 32 characters. Generate one:

```bash
openssl rand -base64 32
```

### Cookies Not Set in SvelteKit Server Actions

Use the `sveltekitCookies` plugin. It must be the last plugin in the array:

```typescript
plugins: [otherPlugins(), sveltekitCookies(getRequestEvent)] // last
```

Requires SvelteKit 2.20.0+ for `getRequestEvent`.

### Session is null in event.locals

The `svelteKitHandler` does not populate `event.locals` automatically. You must call `auth.api.getSession()` in your `handle` hook and assign to `event.locals` manually. See the SvelteKit integration section above.

### "Connection refused" or Server Won't Start

- Verify your database is running and accessible
- Check `DATABASE_URL` in `.env`
- Ensure the database tables exist (run `npx @better-auth/cli migrate`)

### Social Login Redirect Fails

- Verify `BETTER_AUTH_URL` matches your actual app URL
- Check that `trustedOrigins` includes your frontend URL
- Ensure OAuth client ID and secret are correct
- Verify the callback URL is registered with the OAuth provider (default: `{BETTER_AUTH_URL}/api/auth/callback/{provider}`)

### TypeScript Errors with Session Types

Import types from `better-auth`:

```typescript
import type { User, Session } from "better-auth";
```

For plugins that add fields to user/session, the types are inferred automatically when the plugin is added to the server config.

### Database Migration Issues

If `npx @better-auth/cli migrate` fails:
1. Check database connection
2. Try `generate` instead and apply manually
3. For Drizzle: generate the schema file, then use `drizzle-kit push` or `drizzle-kit migrate`

## Best Practices

- Always set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` explicitly — don't rely on inference
- Use the framework-specific client import (`better-auth/svelte`, `better-auth/react`, etc.) for reactive session hooks
- Keep `auth.ts` and `auth-client.ts` in separate files
- Use `auth.api.getSession()` on the server, `authClient.useSession()` on the client
- Run `npx @better-auth/cli generate` after adding any plugin that requires new tables
- For SvelteKit: always add `sveltekitCookies` as the last plugin if using server actions
- Use `trustedOrigins` in production to restrict allowed origins
- Enable rate limiting in production (it's on by default)
- Store OAuth secrets in environment variables, never in code

---

Package: `better-auth`
Docs: https://www.better-auth.com/docs
