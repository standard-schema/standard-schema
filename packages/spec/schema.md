<h1 align="center">
  <img alt="Standard Schema fire logo" loading="lazy" width="50" height="50" decoding="async" data-nimg="1" style="color:transparent" src="https://standardschema.dev/favicon.svg">
  </br>
  Standard Schema</h1>
<p align="center">
  A common interface for TypeScript validation libraries
  <br/>
  <a href="https://standardschema.dev">standardschema.dev</a>
</p>
<br/>

<!-- start -->

Standard Schema is a common interface designed to be implemented by JavaScript and TypeScript schema libraries.

The goal is to make it easier for ecosystem tools to accept user-defined type validators, without needing to write custom logic or adapters for each supported library. And since Standard Schema is a specification, they can do so with no additional runtime dependencies. Integrate once, validate anywhere.

## Who designed it?

The spec was designed by the creators of Zod, Valibot, and ArkType. Recent versions of these libraries already implement the spec (see the [full list of compatible libraries](#what-schema-libraries-implement-the-spec) below).

## The interface

The specification consists of a single TypeScript interface `StandardSchemaV1` to be implemented by any schema library wishing to be spec-compliant.

This interface can be found below in its entirety. Libraries wishing to implement the spec can copy/paste the code block below into their codebase. It's also available at `@standard-schema/spec` on [npm](https://www.npmjs.com/package/@standard-schema/spec) and [JSR](https://jsr.io/@standard-schema/spec).

```ts
/** The Standard Schema interface. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  /** The Standard Schema properties. */
  readonly '~standard': StandardSchemaV1.Props<Input, Output>;
}

export declare namespace StandardSchemaV1 {
  /** The Standard Schema properties interface. */
  export interface Props<Input = unknown, Output = Input> {
    /** The version number of the standard. */
    readonly version: 1;
    /** The vendor name of the schema library. */
    readonly vendor: string;
    /** Validates unknown input values. */
    readonly validate: (
      value: unknown,
      options?: StandardSchemaV1.Options | undefined
    ) => Result<Output> | Promise<Result<Output>>;
    /** Inferred types associated with the schema. */
    readonly types?: Types<Input, Output> | undefined;
  }

  /** The result interface of the validate function. */
  export type Result<Output> = SuccessResult<Output> | FailureResult;

  /** The result interface if validation succeeds. */
  export interface SuccessResult<Output> {
    /** The typed output value. */
    readonly value: Output;
    /** A falsy value for `issues` indicates success. */
    readonly issues?: undefined;
  }

  export interface Options {
    /** Explicit support for additional vendor-specific parameters, if needed. */
    readonly libraryOptions?: Record<string, unknown> | undefined;
  }

  /** The result interface if validation fails. */
  export interface FailureResult {
    /** The issues of failed validation. */
    readonly issues: ReadonlyArray<Issue>;
  }

  /** The issue interface of the failure output. */
  export interface Issue {
    /** The error message of the issue. */
    readonly message: string;
    /** The path of the issue, if any. */
    readonly path?: ReadonlyArray<PropertyKey | PathSegment> | undefined;
    /**
     * The issues of each alternative of a failed union, if any.
     *
     * Only set on an issue for a union that none of its alternatives matched. It holds one array per alternative tried, in the order they were tried, and the `path` of every issue in it starts at the root of the validated input, like the `path` of this issue. Libraries may leave it out, so consumers must not rely on it being present.
     */
    readonly unionIssues?: ReadonlyArray<ReadonlyArray<Issue>> | undefined;
  }

  /** The path segment interface of the issue. */
  export interface PathSegment {
    /** The key representing a path segment. */
    readonly key: PropertyKey;
  }

  /** The Standard Schema types interface. */
  export interface Types<Input = unknown, Output = Input> {
    /** The input type of the schema. */
    readonly input: Input;
    /** The output type of the schema. */
    readonly output: Output;
  }

  /** Infers the input type of a Standard Schema. */
  export type InferInput<Schema extends StandardSchemaV1> = NonNullable<
    Schema['~standard']['types']
  >['input'];

  /** Infers the output type of a Standard Schema. */
  export type InferOutput<Schema extends StandardSchemaV1> = NonNullable<
    Schema['~standard']['types']
  >['output'];
}
```

### Union issues

When a value matches none of the alternatives of a union, a library can report a single issue for the union and attach the issues of every alternative to its `unionIssues`: one array per alternative tried, in the order they were tried. The `path` of each of these issues starts at the root of the validated input, just like the `path` of the union's issue, so it can be used without knowing where the union sits. The property is optional and adding it didn't change the `version` of the spec, so libraries that report the issues of a union in another way, for example directly in `issues`, don't have to set it.

## Design goals

The specification meets a few primary design objectives:

- **Support runtime validation.** Given a Standard Schema compatible validator, you should be able to validate data with it (duh). Any validation errors should be presented in a standardized format.
- **Support static type inference.** For TypeScript libraries that do type inference, the specification provides a standard way for them to "advertise" their inferred type, so it can be extracted and used by external tools.
- **Minimal.** It should be easy for libraries to implement this spec in a few lines of code that call their existing functions/methods.
- **Avoid API conflicts.** The entire spec is tucked inside a single object property called `~standard`, which avoids potential naming conflicts with the API surface of existing libraries.
- **Do no harm to DX.** The `~standard` property is tilde-prefixed to [de-prioritize it in autocompletion](https://x.com/colinhacks/status/1816860780459073933). By contrast, an underscore-prefixed property would show up before properties/methods with alphanumeric names.

## What schema libraries implement the spec?

These are the libraries that have already implemented the Standard Schema interface. (If you maintain a library that implements the spec, [create a PR](https://github.com/standard-schema/standard-schema/compare) to add yourself!)

| Implementer                                                                        | Version(s) | Link                                                                                                       |
| ---------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| [Zod](https://zod.dev)                                                             | 3.24.0+    | [PR](https://github.com/colinhacks/zod/pull/3850)                                                          |
| [Valibot](https://valibot.dev/)                                                    | v1.0+      | [PR](https://github.com/fabian-hiller/valibot/pull/845)                                                    |
| [ArkType](https://arktype.io/)                                                     | v2.0+      | [PR](https://github.com/arktypeio/arktype/pull/1194/files)                                                 |
| [Effect Schema](https://effect.website/docs/schema/introduction/) (⚠️ via adapter) | v3.13.0+   | [PR](https://github.com/Effect-TS/effect/pull/4359)                                                        |
| [Arri Schema](https://github.com/modiimedia/arri)                                  | v0.71.0+   | [PR](https://github.com/modiimedia/arri/pull/130)                                                          |
| [Formgator](https://github.com/GauBen/formgator)                                   | v0.1.0+    | [Commit](https://github.com/GauBen/formgator/commit/12c8a90)                                               |
| [decoders](https://github.com/nvie/decoders)                                       | v2.6.0+    | [PR](https://github.com/nvie/decoders/pull/1213)                                                           |
| [Sury](https://github.com/DZakh/sury)                                              | v9.2.0+    | [PR](https://github.com/DZakh/sury/pull/105)                                                               |
| [Skunkteam Types](https://github.com/skunkteam/types)                              | v9.0.0+    | [PR](https://github.com/skunkteam/types/pull/108)                                                          |
| [DreamIt GraphQL-Std-Schema](https://github.com/dreamit-de/graphql-std-schema)     | v0.1.0+    | [Commit](https://github.com/dreamit-de/graphql-std-schema/commit/c948d4f56ea72d57744976735bedcaea43d33ae1) |
| [ts.data.json](https://github.com/joanllenas/ts.data.json)                         | v2.3.0+    | [PR](https://github.com/joanllenas/ts.data.json/pull/35)                                                   |
| [quartet](https://github.com/whiteand/ts-quartet)                                  | v11.0.3+   | [PR](https://github.com/whiteand/ts-quartet/pull/9/files)                                                  |
| [unhoax](https://sacdenoeuds.github.io/unhoax/)                                    | v0.7.0+    | [Commit](https://github.com/SacDeNoeuds/unhoax/commit/4e7f2d71c98ba9e3e73f029e0af2e46f9980dcbe)            |
| [protovalidate-es](https://github.com/bufbuild/protovalidate-es)                   | v0.5.0+    | [PR](https://github.com/bufbuild/protovalidate-es/pull/54)                                                 |
| [remult](https://remult.dev/docs/standard-schema)                                  | v3.1.1+    | [PR](https://github.com/remult/remult/pull/777)                                                            |
| [yup](https://github.com/jquense/yup)                                              | v1.7.0+    | [PR](https://github.com/jquense/yup/pull/2258)                                                             |
| [joi](https://github.com/hapijs/joi)                                               | v18.0.0+   | [PR](https://github.com/hapijs/joi/pull/3080)                                                              |
| [typia](https://github.com/samchon/typia)                                          | v9.2.0+    | [PR](https://github.com/samchon/typia/pull/1500)                                                           |
| [regle](https://github.com/victorgarciaesgi/regle)                                 | v1.9.0+    | [PR](https://github.com/victorgarciaesgi/regle/pull/191)                                                   |
| [jsonv-ts](https://github.com/dswbx/jsonv-ts)                                      | v0.3.0+    | [PR](https://github.com/dswbx/jsonv-ts/pull/7)                                                             |
| [Evolu](https://github.com/evoluhq/evolu)                                          | v6.0.1+    | [PR](https://github.com/evoluhq/evolu/pull/605)                                                            |
| [zeed](https://github.com/holtwick/zeed)                                           | v1.1.0+    | [Commit](https://github.com/holtwick/zeed/commit/05fb980df7ed0722f45a417bad8f1560195c7e1b)                 |
| [GraphQL Standard Schema](https://github.com/apollographql/graphql-standard-schema)| v0.2.1+    | from the start                                                                                             |
| [Paseri](https://paseri.dev)                                                       | v0.2.1+    | [Commit](https://github.com/vbudovski/paseri/commit/fa08ee01947de7d6b229d9a7ac21b66164f682d4)              |
| [VineJS](https://github.com/vinejs/vine)                                           | v4.0.0+    | [Commit](https://github.com/vinejs/vine/commit/768beed3a6b0230b1fb1f340615c8b880c98515a)                   |
| [validate.js](https://github.com/jakelazaroff/validate.js)                         | v0.1.0+    | from the start                                                                                             |
| [Lex SDK](https://github.com/bluesky-social/atproto/tree/main/packages/lex/lex)    | v0.0.21+   | [PR](https://github.com/bluesky-social/atproto/pull/4734)                                                  |
| [@chrock-studio/overload](https://jsr.io/@chrock-studio/overload)                  | v0.2.0+    | [Commit](https://github.com/chrock-studio/toolbox/commit/0ca93098d666c19f2728761deefc68b995ede4dc)         |
| [ovr Schema](https://ovrjs.com/07-schema)                                          | v6.2.0+    | [PR](https://github.com/ovrjs/ovr/pull/47)                                                                 |
| [@cleverbrush/schema](https://schema.cleverbrush.com/)                         | v2.0.0+    | [Commit](https://github.com/cleverbrush/framework/commit/d65d3af4326f32de7a5defc307a0e40d5562e63e)         |
| [Raptor (Validator)](https://raptorjs.com)                                         | v0.9.0+    | [PR](https://github.com/raptor-js/validator/releases/tag/0.9.0)                                            |
| [Mongoose](https://github.com/Automattic/mongoose)                                 | v9.7.0+    | [PR](https://github.com/Automattic/mongoose/pull/16308)                                                    |
| [snap-validate](https://github.com/aniru-dh21/snap-validate)                       | v0.4.4+    | [Commit](https://github.com/aniru-dh21/snap-validate/commit/de15fee955799e7b0aeb25d62710826d1643ceb7)      |
| [is-kit](https://is-kit.dev/) (⚠️ via adapter)                                     | v1.17.0+   | [PR](https://github.com/necoz-oss/is-kit/pull/485)                                                         |

## What tools / frameworks accept spec-compliant schemas?

The following tools accept user-defined schemas conforming to the Standard Schema spec. (If you maintain a tool that supports Standard Schemas, [create a PR](https://github.com/standard-schema/standard-schema/compare) to add yourself!)

| Integrator                                                                    | Description                                                                                                                           | Link                                                                                                  |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [tRPC](https://trpc.io)                                                       | Move fast and break nothing, end-to-end typesafe APIs made easy                                                                       | [PR](https://github.com/trpc/trpc/pull/6079)                                                          |
| [TanStack Form](https://tanstack.com/form)                                    | Headless, performant, and type-safe form state management for TS/JS, React, Vue, Angular, Solid, and Lit                              | [PR](https://github.com/TanStack/form/pull/1020)                                                      |
| [TanStack Router](https://tanstack.com/router/latest)                         | A fully type-safe React router with built-in data fetching, stale-while revalidate caching and first-class search-param APIs          | [PR](https://github.com/TanStack/router/pull/2602)                                                    |
| [Hono Middleware](https://hono.dev)                                           | Fast, lightweight server, built on Web Standards                                                                                      | [PR](https://github.com/honojs/middleware/pull/887)                                                   |
| [Elysia](https://elysiajs.com)                                                | Ergonomic framework for humans                                                                                                        | [PR](https://github.com/elysiajs/elysia/pull/1381)                                                    |
| [Qwik 🚧](https://qwik.dev/)                                                  | Instant-loading web apps, without effort                                                                                              | [PR](https://github.com/QwikDev/qwik/pull/7281)                                                       |
| [UploadThing](https://uploadthing.com/)                                       | File uploads for modern web devs                                                                                                      | [Docs](https://docs.uploadthing.com/file-routes#input)                                                |
| [T3 Env](https://env.t3.gg/docs/introduction)                                 | Framework agnostic validation for type-safe environment variables                                                                     | [PR](https://github.com/t3-oss/t3-env/pull/299)                                                       |
| [OpenAuth](https://openauth.js.org/)                                          | Universal, standards-based auth provider                                                                                              | [Docs](https://openauth.js.org/docs/#server)                                                          |
| [renoun](https://www.renoun.dev/)                                             | The documentation toolkit for React                                                                                                   | [Docs](https://www.renoun.dev/utilities/file-system#schema-validation)                                |
| [Formwerk](https://formwerk.dev/)                                             | A Vue.js framework for building high-quality, accessible, delightful forms                                                            | [PR](https://github.com/formwerkjs/formwerk/pull/68)                                                  |
| [GQLoom](https://gqloom.dev/)                                                 | Weave GraphQL schema and resolvers using Standard Schema                                                                              | [PR](https://github.com/modevol-com/gqloom/pull/7)                                                    |
| [Nuxt UI](https://ui.nuxt.com/)                                               | A UI library for modern web apps, powered by Vue & Tailwind CSS                                                                       | [PR](https://github.com/nuxt/ui/pull/2303)                                                            |
| [oRPC](https://orpc.unnoq.com/)                                               | Typesafe APIs made simple 🪄                                                                                                          | [PR](https://github.com/unnoq/orpc/pull/50)                                                           |
| [Regle](https://reglejs.dev/)                                                 | Type-safe model-based form validation library for Vue.js                                                                              | [PR](https://github.com/victorgarciaesgi/regle/pull/46)                                               |
| [upfetch](https://github.com/L-Blondy/up-fetch)                               | Tiny & composable fetch configuration tool with sensible defaults and built-in schema validation                                      | [PR](https://github.com/L-Blondy/up-fetch/pull/11)                                                    |
| [rest-client](https://github.com/logione/rest-client)                         | Ultra-lightweight and easy-to-use http(s) client for node.js supporting JSON and streams with no external dependencies                | [Docs](https://github.com/logione/rest-client)                                                        |
| [make-service](https://github.com/gustavoguichard/make-service)               | A set of utilities to improve the DX of native `fetch` to better interact with external APIs                                          | [PR](https://github.com/gustavoguichard/make-service/pull/57)                                         |
| [call-api](https://github.com/zayne-labs/callapi)                             | A lightweight fetching library with retries, interceptors, request deduplication and more                                             | [PR](https://github.com/zayne-labs/call-api/pull/131)                                                 |
| [cachified](https://github.com/epicweb-dev/cachified)                         | Use everything as a cache with type-safety (by Standard Schema), stale-while-revalidate, parallel-fetch deduplication, ...            | [Docs](https://github.com/epicweb-dev/cachified?tab=readme-ov-file#type-safety-with-schema-libraries) |
| [React Hook Form](https://github.com/react-hook-form/react-hook-form)         | React Hooks for form state management and validation (Web + React Native)                                                             | [PR](https://github.com/react-hook-form/resolvers/pull/738)                                           |
| [Mage](https://github.com/deno-mage/server)                                   | Build web applications with Deno and Preact                                                                                           | [Docs](https://deno-mage.com/validation)                                                              |
| [Better-fetch](https://github.com/bekacru/better-fetch)                       | Advanced fetch library for TypeScript with Zod validation, pre-defined routes, hooks, plugins and more                                | [Docs](https://better-fetch.vercel.app/)                                                              |
| [server-act](https://github.com/chungweileong94/server-act)                   | A simple React server action builder that provides input validation                                                                   | [PR](https://github.com/chungweileong94/server-act/pull/37)                                           |
| [xink](https://github.com/xinkjs/xink)                                        | A filesystem API router, inspired by SvelteKit                                                                                        | [Docs](https://github.com/xinkjs/xink?tab=readme-ov-file#using-standard-schema)                       |
| [xsAI](https://github.com/moeru-ai/xsai)                                      | Extra-small AI SDK                                                                                                                    | [Docs](https://xsai.js.org/docs/packages/tool)                                                        |
| [xsSchema](https://github.com/moeru-ai/xsai/blob/main/packages/xsschema)      | Extra-small, Standard Schema-based alternative to typeschema                                                                          | [Docs](https://xsai.js.org/docs/packages-top/xsschema)                                                |
| [xsMCP](https://github.com/moeru-ai/xsmcp)                                    | Extra-small MCP SDK                                                                                                                   | [Docs](https://xsmcp.js.org/docs/server/shared/tools)                                                 |
| [DreamIT GraphQL-Server](https://github.com/dreamit-de/graphql-server)        | GraphQL server written in NodeJS/TypeScript                                                                                           | [PR](https://github.com/dreamit-de/graphql-server/pull/479)                                           |
| [Astro Typesafe Routes](https://github.com/feelixe/astro-typesafe-routes)     | An Astro integration for typesafe URL generation and routing                                                                          | [PR](https://github.com/feelixe/astro-typesafe-routes/pull/52)                                        |
| [Muppet](https://github.com/muppet-dev/muppet)                                | Build MCPs (Model Context Protocol) on top of Hono                                                                                    | [Repo](https://github.com/muppet-dev/muppet)                                                          |
| [ts-ics](https://github.com/Neuvernetzung/ts-ics)                             | Parse and generate iCalendar with TypeScript                                                                                          | [PR](https://github.com/Neuvernetzung/ts-ics/pull/148)                                                |
| [kvdex](https://github.com/oliver-oloughlin/kvdex)                            | A high-level abstraction layer for Deno KV. Works in Deno, Bun, Node.js and the browser 🦕🗝️                                          | [PR](https://github.com/oliver-oloughlin/kvdex/pull/271)                                              |
| [FastMCP](https://github.com/punkpeye/fastmcp)                                | A TypeScript framework for building MCP servers capable of handling client sessions                                                   | [PR](https://github.com/punkpeye/fastmcp/pull/27)                                                     |
| [RVF](https://www.rvf-js.io/)                                                 | Easy and powerful form state management and validation for React                                                                      | [PR](https://github.com/airjp73/rvf/pull/431)                                                         |
| [SchemQl](https://github.com/a2lix/schemql)                                   | A lightweight TypeScript library that enhances your SQL workflow by combining raw SQL with targeted type safety and schema validation | [Repo](https://github.com/a2lix/schemql)                                                              |
| [data-double-dash](https://gitlab.com/alexandre-fernandez/data-double-dash)   | Type-safe component framework for multi-page applications                                                                             | [Docs](https://gitlab.com/alexandre-fernandez/data-double-dash)                                       |
| [Slonik](https://github.com/gajus/slonik)                                     | A Node.js PostgreSQL client with runtime and build time type safety, and composable SQL                                               | [PR](https://github.com/gajus/slonik/pull/695)                                                        |
| [Nuxt Safe Runtime Config](https://github.com/onmax/nuxt-safe-runtime-config) | Validate Nuxt runtime config at build time using Zod, Valibot, ArkType, or any Standard Schema compatible library                     | [Docs](https://github.com/onmax/nuxt-safe-runtime-config)                                             |
| [Content Collections](https://www.content-collections.dev/)                   | A library for converting content into type-safe data collections                                                                      | [PR](https://github.com/sdorra/content-collections/pull/570)                                          |
| [safeway](https://github.com/EskiMojo14/safeway)                              | A type-safe serialisation and validation wrapper for string storage APIs like `localStorage` and `sessionStorage`                     | [Docs](https://github.com/EskiMojo14/safeway/blob/main/README.md)                                     |
| [True Myth](https://true-myth.js.org)                                         | Safe, idiomatic null, error, and async code handling in TypeScript, with `Maybe`, `Result`, and `Task` types that are really nice     | [Guide](https://true-myth.js.org/guide/understanding/standard-schema.html)                            |
| [@sugardarius/anzen](https://anzen.sugardarius.dev/)                          | A flexible, framework validation agnostic, type-safe factory for creating Next.JS App Router route handlers                           | [Docs](https://anzen.sugardarius.dev/)                                                                |
| [Conformal](https://github.com/marcomuser/conformal)                          | A framework-agnostic library for strongly typed FormData parsing                                                                      | [Repo](https://github.com/marcomuser/conformal)                                                       |
| [next-safe-action](https://next-safe-action.dev)                              | Type safe and validated Server Actions in your Next.js project                                                                        | [PR](https://github.com/TheEdoRan/next-safe-action/pull/324)                                          |
| [Event Tracker](https://event-tracker.offlegacy.org/en)                       | A library for event tracking in React applications                                                                                    | [Docs](https://event-tracker.offlegacy.org/en/docs/data-type-validation)                              |
| [zod-jsonrpc](https://github.com/danscan/zod-jsonrpc)                         | Type-safe JSON-RPC 2.0 clients and servers                                                                                            | [Docs](https://github.com/danscan/zod-jsonrpc)                                                        |
| [xignal](https://github.com/flamrdevs/xignal)                                 | signals state management for real                                                                                                     | [Repo](https://github.com/flamrdevs/xignal)                                                           |
| [svelte-jsonschema-form](https://github.com/x0k/svelte-jsonschema-form)       | Svelte 5 library for creating forms based on JSON schema                                                                              | [Docs](https://x0k.dev/svelte-jsonschema-form/validators/standard-schema/)                            |
| [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)                  | A powerful data fetching and caching tool, included with Redux Toolkit                                                                | [Docs](https://redux-toolkit.js.org/rtk-query/usage-with-typescript#schema-validation)                |
| [Inngest](https://www.inngest.com)                                            | Event-driven durable workflow engine that runs on any cloud                                                                           | [Docs](https://www.inngest.com/docs/reference/client/create#defining-event-payload-types)             |
| [BUPKIS](https://github.com/boneskull/bupkis)                                 | Uncommonly extensible assertions for the beautiful people                                                                             | [Docs](https://bupkis.zip)                                                                            |
| [Fragno](https://fragno.dev)                                                  | Build framework-agnostic TypeScript libraries that embed backend and frontend logic in user applications                              | [Docs](https://fragno.dev/docs/for-library-authors/features/route-definition#input-schema)            |
| [Reatom](https://reatom.dev/)                                                 | Powerful framework agnostic state-manager with signals, routing, forms out-of-the-box                                                 | [Docs](https://v1000.reatom.dev/handbook/forms/concepts/field-atom/#standard-schema)                  |
| [Tako](https://takojs.github.io/)                                             | A CLI framework that works on any JavaScript runtime                                                                                  | [Docs](https://github.com/takojs/tako/blob/main/README.md)                                            |
| [@zap-studio/validation](https://github.com/zap-studio/monorepo)              | Standard Schema utilities and ValidationError helpers                                                                                 | [Docs](https://www.zapstudio.dev/docs/packages/validation)                                            |
| [@restatedev/restate-sdk](https://github.com/restatedev/sdk-typescript/)      | Durable functions and agents with typesafe interfaces & clients validation                                                            | [Docs](https://docs.restate.dev/develop/ts/serialization)                                             |
| [WireTyped](https://github.com/kasperrt/wiretyped)                            | Universal fetch-based, typed HTTP client with error-first ergonomics, retries, caching, SSE, and Standard Schema validation           | [Docs](https://wiretyped.io/)                                                                         |
| [editate](https://github.com/inokawa/editate)                                 | A type-safe contenteditable state manager.                                                                                            | [Repo](https://github.com/inokawa/editate)                                                            |
| [@chrock-studio/overload](https://jsr.io/@chrock-studio/overload)             | Type-safe runtime function overloading, validation with Standard Schema                                                               | [Docs](https://jsr.io/@chrock-studio/overload/doc) |
| [Cleverbrush Schema](https://docs.cleverbrush.com/schema)                     | Schema validator, can consume other Standard Schema objects as subschemas                                                             | [Docs](https://github.com/cleverbrush/framework/blob/master/libs/schema/README.md)                    |
| [Zen Router](https://zenrouter.liveblocks.io)                                 | Opinionated HTTP router with typed path params, built-in body validation, and a clean model for authentication                        | [Docs](https://zenrouter.liveblocks.io)                                                               |
| [Raptor](https://raptorjs.com)                                                | A lightweight middleware framework for Deno, Bun & Node.js                                                                            | [Docs](https://raptorjs.com/docs)                                                                     |
| [OpenWorkflow](https://openworkflow.dev)                                      | A TypeScript framework for building durable, resumable workflows                                                                      | [Docs](https://openworkflow.dev/docs/standard-schema)                                                 |
| [BareJS](https://xarhang.github.io/bareJS/)                                   | JIT-compiled TypeScript web framework for Bun, Node.js, Deno & Edge with sync/async fail-closed Standard Schema validation            | [Docs](https://xarhang.github.io/bareJS/docs.html#guide)                                              |
| [Native Form](https://github.com/sunilsv26/native-form)                       | Zero-registration, native HTML-first form engine for modern web apps with built-in Standard Schema validation                         | [Repo](https://github.com/sunilsv26/native-form)                                                      |
| [dynotable-orm](https://dynotable.com/orm)                                    | A type-safe DynamoDB ORM for TypeScript: models from any Standard Schema, with typed keys, updates, conditions and queries            | [Docs](https://dynotable.com/orm/schema-validation)                                                   |

<!-- ## How can my schema library implement the spec?

Schema libraries that want to support Standard Schema must implement the `StandardSchemaV1` interface. Start by copying the specification file above into your library. It consists of types only.

Then implement the spec by adding the `~standard` property to your validator objects/instances. We recommend using `extends` / `implements` to ensure static agreement with the interface. It doesn't matter whether your schema library returns plain objects, functions, or class instances. The only thing that matters is that the `~standard` property is defined somehow.

Here's a simple worked example of a string validator that implements the spec.

```ts
import type {StandardSchemaV1} from '@standard-schema/spec';

// Step 1: Define the schema interface
interface StringSchema extends StandardSchemaV1<string> {
  type: 'string';
  message: string;
}

// Step 2: Implement the schema interface
function string(message: string = 'Invalid type'): StringSchema {
  return {
    type: 'string',
    message,
    '~standard': {
      version: 1,
      vendor: 'valizod',
      validate(value) {
        return typeof value === 'string' ? {value} : {issues: [{message}]};
      },
    },
  };
}
```

We recommend defining the `~standard.validate()` function in terms of your library's existing validation functions/methods. Ideally implementing the spec only requires a handful of lines of code.

Avoid returning `Promise` from `~standard.validate()` unless absolutely necessary. Some third-party libraries may not support async validation. -->

<!-- ## How do I accept Standard Schemas in my library?

Third-party libraries and frameworks can leverage the Standard Schema spec to accept user-defined schemas in a type-safe way.

To get started, copy and paste the specification file into your project. Alternatively (if you are okay with the extra dependency), you can install the `@standard-schema/spec` package from [npm](https://www.npmjs.com/package/@standard-schema/spec) or [JSR](https://jsr.io/@standard-schema/spec) as a dependency. _It is not recommended to install as a dev dependency, see the [associated FAQ](#can-i-add-it-as-a-dev-dependency) for details_.

```sh
npm install @standard-schema/spec       # npm
yarn add @standard-schema/spec          # yarn
pnpm add @standard-schema/spec          # pnpm
bun add @standard-schema/spec           # bun
deno add jsr:@standard-schema/spec      # deno
```

Here's a simple example of a generic function that accepts an arbitrary spec-compliant validator and uses it to parse some data.

```ts
import type {StandardSchemaV1} from '@standard-schema/spec';

export async function standardValidate<T extends StandardSchemaV1>(
  schema: T,
  input: StandardSchemaV1.InferInput<T>
): Promise<StandardSchemaV1.InferOutput<T>> {
  let result = schema['~standard'].validate(input);
  if (result instanceof Promise) result = await result;

  // if the `issues` field exists, the validation failed
  if (result.issues) {
    throw new Error(JSON.stringify(result.issues, null, 2));
  }

  return result.value;
}
```

This concise function can accept inputs from any spec-compliant schema library.

```ts
import * as z from 'zod';
import * as v from 'valibot';
import {type} from 'arktype';

const zodResult = await standardValidate(z.string(), 'hello');
const valibotResult = await standardValidate(v.string(), 'hello');
const arktypeResult = await standardValidate(type('string'), 'hello');
``` -->

## FAQ

These are the most frequently asked questions about Standard Schema. If your question is not listed, feel free to create an issue.

### Do I need to add `@standard-schema/spec` as a dependency?

No. The `@standard-schema/spec` package is completely optional. You can just copy and paste the types into your project. We guarantee no breaking changes without a major version bump.

If you don't mind additional dependencies, you can add `@standard-schema/spec` as a dependency and consume it with `import type`. The `@standard-schema/spec` package contains no runtime code and only exports types.

### Can I add it as a dev dependency?

Despite being types-only, you should _not_ install `@standard-schema/spec` as a dev dependency. By accepting Standard Schemas as part of your public API, the Standard Schema interface becomes a part of your library's public API. As such, it _must_ be available whenever/wherever your library gets installed, even in production installs. For this to happen, it must be installed as a regular dependency.

### Why did you prefix the `~standard` property with `~`?

The goal of prefixing the key with `~` is to both avoid conflicts with existing API surfaces and to de-prioritize these keys in auto-complete. The `~` character is one of the few ASCII characters that occurs after `A-Za-z0-9` lexicographically, so VS Code puts these suggestions at the bottom of the list.

![Screenshot showing the de-prioritization of the `~` prefix keys in VS Code.](https://github.com/standard-schema/standard-schema/assets/3084745/5dfc0219-7531-481e-9691-cff5bc471378)

### Why not use a symbol key?

In TypeScript, using a plain `Symbol` inline as a key always collapses to a simple `symbol` type. This would cause conflicts with other schema properties that use symbols.

```ts
const object = {
  [Symbol.for('~output')]: 'some data',
};
// { [k: symbol]: string }
```

Unique symbols can also be declared in a "nominal" way that won't collapse. In this case the symbol key is sorted alphabetically in autocomplete according to the symbol's variable name.

![Screenshot showing the prioritization of external symbols in VS Code](https://github.com/standard-schema/standard-schema/assets/3084745/82c47820-90c3-4163-a838-858b987a6bea)

Thus, these symbol keys don't get sorted to the bottom of the autocomplete list, unlike tilde-prefixed string keys.

### How do I get the issues of a failed union?

Some libraries report a failed union as a single issue and attach the issues of each of its alternatives to `unionIssues`. Read them when the union's message isn't enough, for example to show a message next to each form field. Since libraries may leave the property out, always fall back to the issue itself.

```ts
import type {StandardSchemaV1} from '@standard-schema/spec';

const flattenIssues = (
  issues: ReadonlyArray<StandardSchemaV1.Issue>
): StandardSchemaV1.Issue[] =>
  issues.flatMap((issue) =>
    issue.unionIssues?.length
      ? flattenIssues(issue.unionIssues.flat())
      : [issue]
  );
```

### How to only allow synchronous validation?

The `~standard.validate()` function might return a synchronous value _or_ a `Promise`. If you only accept synchronous validation, you can simply throw an error if the returned value is an instance of `Promise`. Libraries are encouraged to preferentially use synchronous validation whenever possible.

```ts
import type {StandardSchemaV1} from '@standard-schema/spec';

function validateInput(schema: StandardSchemaV1, data: unknown) {
  const result = schema['~standard'].validate(data);
  if (result instanceof Promise) {
    throw new TypeError('Schema validation must be synchronous');
  }
  // ...
}
```
