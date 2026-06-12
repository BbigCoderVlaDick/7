/**
 * TYPE TESTS
 * Перевіряє, що неправильні виклики відловлюються TypeScript.
 * Запуск: npm run type-tests
 *
 * @ts-expect-error — наступний рядок МАЄ бути помилкою TS.
 * Якщо помилки НЕ буде — сам @ts-expect-error стане помилкою.
 */

import { createApiClient } from "./api-client";
import type { ApiSchema } from "./api-schema";
import type {
  ExtractRouteParams,
  MethodsOf,
  PathsWithMethod,
  ResponseOf,
} from "./types";

const client = createApiClient<ApiSchema>();

// ─── ✅ Valid calls (must compile without errors) ──────────────────────────────

void client.request("/users", "GET", { query: { page: 1, limit: 10 } });
void client.request("/users", "GET", {});
void client.request("/users", "POST", { body: { name: "Ann", email: "ann@mail.com" } });
void client.request("/users/:id", "GET", { params: { id: "1" } });
void client.request("/users/:id", "PATCH", { params: { id: "1" }, body: { name: "x" } });
void client.request("/users/:id", "DELETE", { params: { id: "1" } });
void client.request("/posts", "GET", { query: { page: 1 } });
void client.request("/posts", "POST", { body: { title: "Hello", authorId: 1 } });
void client.request("/posts/:postId", "GET", { params: { postId: "5" } });
void client.request("/posts/:postId", "DELETE", { params: { postId: "5" } });

// ─── ❌ Invalid: unknown path ──────────────────────────────────────────────────

// @ts-expect-error "/unknown" is not in ApiSchema
void client.request("/unknown", "GET", {});

// ─── ❌ Invalid: method not available on path ──────────────────────────────────

// @ts-expect-error DELETE is not defined on /users
void client.request("/users", "DELETE", {});

// @ts-expect-error PUT is not defined on /users
void client.request("/users", "PUT", {});

// @ts-expect-error GET is not defined on /users/:id for this method combo
void client.request("/users/:id", "POST", { body: { name: "x", email: "x" } });

// ─── ❌ Invalid: missing required params ───────────────────────────────────────

// @ts-expect-error params.id is required for /users/:id GET
void client.request("/users/:id", "GET", {});

// @ts-expect-error params is required for /users/:id DELETE
void client.request("/users/:id", "DELETE", {});

// ─── ❌ Invalid: wrong param key ───────────────────────────────────────────────

// @ts-expect-error "userId" is wrong — schema expects "id"
void client.request("/users/:id", "GET", { params: { userId: "123" } });

// ─── ❌ Invalid: body not allowed on GET ──────────────────────────────────────

// @ts-expect-error body is not allowed for GET /users
void client.request("/users", "GET", { body: { name: "John" } });

// ─── ❌ Invalid: query not allowed on /users/:id GET ──────────────────────────

// @ts-expect-error query is not allowed for GET /users/:id (no query in schema)
void client.request("/users/:id", "GET", { params: { id: "1" }, query: { page: 1 } });

// ─── ❌ Invalid: missing required body ────────────────────────────────────────

// @ts-expect-error body is required for POST /users
void client.request("/users", "POST", {});

// ─── ✅ Type-level utilities ──────────────────────────────────────────────────

// ExtractRouteParams
type P1 = ExtractRouteParams<"/users/:id">;
const _p1: P1 = { id: "1" };

type P2 = ExtractRouteParams<"/users/:id/posts/:postId">;
const _p2: P2 = { id: "1", postId: "5" };

// ResponseOf
type R1 = ResponseOf<ApiSchema, "/users", "GET">;
const _r1: R1 = [{ id: 1, name: "x", email: "x@x.com" }];

type R2 = ResponseOf<ApiSchema, "/users/:id", "DELETE">;
const _r2: R2 = { success: true };

// MethodsOf
type M1 = MethodsOf<ApiSchema, "/users">;
const _m1: M1 = "GET";
const _m2: M1 = "POST";

// @ts-expect-error DELETE is not a valid method for /users
const _m3: M1 = "DELETE";

// PathsWithMethod
type PP1 = PathsWithMethod<ApiSchema, "POST">;
const _pp1: PP1 = "/users";
const _pp2: PP1 = "/posts";

// @ts-expect-error /users/:id does not have POST method
const _pp3: PP1 = "/users/:id";

// Suppress unused variable warnings
void _p1; void _p2; void _r1; void _r2; void _m1; void _m2; void _m3;
void _pp1; void _pp2; void _pp3;
