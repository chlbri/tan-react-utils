import type { AbsoluteToPath, RegisteredRouter } from '@tanstack/react-router';

/**
 * Cast type - Narrows `T` to `U` when it is assignable to it, otherwise
 * resolves to `U`.
 *
 * @template T - Candidate type.
 * @template U - Fallback type.
 */
export type Cast<T, U> = T extends U ? T : U;

/**
 * Union of absolute paths accepted by the registered TanStack Router.
 *
 * Passing `'/'` as the `TFrom` argument to the type {@linkcode AbsoluteToPath}
 * removes the relative `.`/`..` entries and keeps only the absolute `to` paths.
 * The union is generated from the route tree and normalizes its entries:
 *
 * - Pathless layout segments (`_pathlessLayout`) and their route IDs are
 *   stripped, so `_pathlessLayout.a` becomes `/a`.
 * - Pathless route group directories (`(group)`) are stripped.
 * - Index routes are normalized, so the index route of `/posts` is `/posts`;
 *   `/posts/` is also included when `trailingSlash` allows it.
 * - Dynamic segments keep their parameter name, so `/posts/$postId` stays
 *   parameterized.
 *
 * Falls back to `string` when the consumer has not registered a router or has
 * disabled route types.
 *
 * @template TFrom - Route the absolute paths are resolved from, defaults to `/`.
 */
export type Paths<TFrom extends AbsoluteToPath<RegisteredRouter, '/'> = '/'> =
  TFrom extends string ? AbsoluteToPath<RegisteredRouter, TFrom> : string;
