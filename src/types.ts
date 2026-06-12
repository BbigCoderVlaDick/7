// ─── HTTP ─────────────────────────────────────────────────────────────────────

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// ─── Endpoint definition shape ────────────────────────────────────────────────

export type EndpointDef = {
  params?: Record<string, string>;
  query?: Record<string, unknown>;
  body?: Record<string, unknown>;
  response: unknown;
};

// A path in the schema maps method → EndpointDef
export type PathDef = {
  [M in HttpMethod]?: EndpointDef;
};

// The full schema type
export type ApiSchema = {
  [path: string]: PathDef;
};

// ─── Schema helpers ───────────────────────────────────────────────────────────

/** All paths defined in TSchema */
export type PathsOf<TSchema extends ApiSchema> = keyof TSchema & string;

/** All HTTP methods available on a given path */
export type MethodsOf<
  TSchema extends ApiSchema,
  TPath extends PathsOf<TSchema>
> = keyof TSchema[TPath] & HttpMethod;

/** All paths that support a specific method */
export type PathsWithMethod<
  TSchema extends ApiSchema,
  TMethod extends HttpMethod
> = {
  [P in PathsOf<TSchema>]: TMethod extends keyof TSchema[P] ? P : never;
}[PathsOf<TSchema>];

/** Resolve the endpoint definition for a specific path + method */
export type EndpointOf<
  TSchema extends ApiSchema,
  TPath extends PathsOf<TSchema>,
  TMethod extends MethodsOf<TSchema, TPath>
> = TSchema[TPath][TMethod] extends EndpointDef
  ? TSchema[TPath][TMethod]
  : never;

/** Extract the response type for a specific path + method */
export type ResponseOf<
  TSchema extends ApiSchema,
  TPath extends PathsOf<TSchema>,
  TMethod extends MethodsOf<TSchema, TPath>
> = EndpointOf<TSchema, TPath, TMethod>["response"];

// ─── ExtractRouteParams (template literal + infer) ────────────────────────────

/**
 * Extracts route params from a path string.
 * ExtractRouteParams<"/users/:id/posts/:postId"> → { id: string; postId: string }
 */
export type ExtractRouteParams<T extends string> =
  T extends `${string}:${infer Param}/${infer Rest}`
    ? { [K in Param | keyof ExtractRouteParams<`/${Rest}`>]: string }
    : T extends `${string}:${infer Param}`
    ? { [K in Param]: string }
    : Record<never, never>;

// ─── RequestConfig builder ────────────────────────────────────────────────────

/**
 * Builds the config type for a given endpoint.
 * Keys that exist in the endpoint are required/optional as defined.
 * Keys that DON'T exist in the endpoint are excluded (typed as `never`)
 * so TypeScript will reject them at the call site.
 */
export type RequestConfig<E> =
  (E extends { params: infer P } ? { params: P } : { params?: never }) &
  (E extends { query: infer Q } ? { query?: Q } : { query?: never }) &
  (E extends { body: infer B } ? { body: B } : { body?: never });

// ─── Middleware types ─────────────────────────────────────────────────────────

export type RequestContext = {
  path: string;
  method: HttpMethod;
  config: Record<string, unknown>;
};

export type ResponseContext<T> = {
  path: string;
  method: HttpMethod;
  response: T;
};

export type Middleware = {
  beforeRequest?: (ctx: RequestContext) => void | Promise<void>;
  afterResponse?: <T>(ctx: ResponseContext<T>) => void | Promise<void>;
  onError?: (error: unknown, ctx: RequestContext) => void | Promise<void>;
};
