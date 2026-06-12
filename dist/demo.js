"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_client_1 = require("./api-client");
const utils_1 = require("./utils");
const sep = (title) => console.log(`\n${"═".repeat(60)}\n  ${title}\n${"═".repeat(60)}`);
// ─── Create client with middleware ────────────────────────────────────────────
const client = (0, api_client_1.createApiClient)("https://api.example.com");
client.use({
    beforeRequest: (ctx) => {
        console.log(`  → [before] ${ctx.method} ${ctx.path}`);
    },
    afterResponse: (ctx) => {
        console.log(`  ← [after]  ${ctx.method} ${ctx.path} — OK`);
    },
    onError: (err, ctx) => {
        console.error(`  ✗ [error]  ${ctx.method} ${ctx.path}:`, err);
    },
});
async function runDemo() {
    // ── 1. GET /users ──────────────────────────────────────────────────────────
    sep("1. GET /users  (with query)");
    const users = await client.request("/users", "GET", {
        query: { page: 1, limit: 10 },
    });
    // TypeScript knows: users is { id: number; name: string; email: string }[]
    console.log(`  Found ${users.length} users. First: ${users[0]?.name}`);
    // ── 2. POST /users ─────────────────────────────────────────────────────────
    sep("2. POST /users  (create user)");
    const newUser = await client.request("/users", "POST", {
        body: { name: "John Doe", email: "john@example.com" },
    });
    console.log(`  Created user id=${newUser.id}, name="${newUser.name}"`);
    // ── 3. GET /users/:id ──────────────────────────────────────────────────────
    sep("3. GET /users/:id  (single user)");
    const user = await client.request("/users/:id", "GET", {
        params: { id: "1" },
    });
    console.log(`  User: id=${user.id}, email="${user.email}"`);
    // ── 4. PATCH /users/:id ────────────────────────────────────────────────────
    sep("4. PATCH /users/:id  (partial update)");
    const updated = await client.request("/users/:id", "PATCH", {
        params: { id: "1" },
        body: { name: "Alice Updated" },
    });
    console.log(`  Updated: id=${updated.id}, name="${updated.name}"`);
    // ── 5. DELETE /users/:id ───────────────────────────────────────────────────
    sep("5. DELETE /users/:id");
    const deleted = await client.request("/users/:id", "DELETE", {
        params: { id: "2" },
    });
    console.log(`  Deleted: success=${deleted.success}`);
    // ── 6. GET /posts ──────────────────────────────────────────────────────────
    sep("6. GET /posts  (with query filter)");
    const posts = await client.request("/posts", "GET", {
        query: { page: 1, authorId: 1 },
    });
    console.log(`  Found ${posts.length} posts. First: "${posts[0]?.title}"`);
    // ── 7. POST /posts ─────────────────────────────────────────────────────────
    sep("7. POST /posts  (create post)");
    const newPost = await client.request("/posts", "POST", {
        body: { title: "TypeScript is Amazing", authorId: 1 },
    });
    console.log(`  Created post id=${newPost.id}, title="${newPost.title}"`);
    // ── 8. GET /posts/:postId ──────────────────────────────────────────────────
    sep("8. GET /posts/:postId");
    const post = await client.request("/posts/:postId", "GET", {
        params: { postId: "1" },
    });
    console.log(`  Post: id=${post.id}, title="${post.title}"`);
    // ── 9. DELETE /posts/:postId ───────────────────────────────────────────────
    sep("9. DELETE /posts/:postId");
    const deletedPost = await client.request("/posts/:postId", "DELETE", {
        params: { postId: "1" },
    });
    console.log(`  Deleted: success=${deletedPost.success}`);
    // ── UTILITY TYPES DEMO ─────────────────────────────────────────────────────
    sep("10. TYPE-LEVEL UTILITIES (compile-time checks)");
    // → { id: string; postId: string }
    const p = { id: "1", postId: "10" };
    console.log("  ExtractRouteParams<'/users/:id/posts/:postId'>:", p);
    const sample = [{ id: 1, name: "A", email: "a@a.com" }];
    console.log("  ResponseOf<ApiSchema, '/users', 'GET'>:", sample);
    const m = "GET"; // or "POST"
    console.log("  MethodsOf<ApiSchema, '/users'>:", m, "(GET | POST)");
    const pp = "/users"; // or "/posts"
    console.log("  PathsWithMethod<ApiSchema, 'POST'>:", pp, "('/users' | '/posts')");
    // ── URL BUILDER ────────────────────────────────────────────────────────────
    sep("11. buildUrl + buildQuery");
    const url1 = (0, utils_1.buildUrl)("/users/:id/posts/:postId", { id: "1", postId: "10" });
    console.log(`  buildUrl('/users/:id/posts/:postId', {id:'1', postId:'10'}) = "${url1}"`);
    const qs = (0, utils_1.buildQuery)({ page: 1, limit: 10, search: "angular" });
    console.log(`  buildQuery({page:1, limit:10, search:'angular'}) = "${qs}"`);
    // ── RUNTIME VALIDATION ERROR ───────────────────────────────────────────────
    sep("12. Runtime validation — missing params");
    try {
        // Force a runtime error by bypassing TS with cast
        await client
            .request("/users/:id", "GET", {});
    }
    catch (err) {
        if (err instanceof Error) {
            console.log(`  ✓ Caught: ${err.message}`);
        }
    }
    sep("DEMO COMPLETE");
}
runDemo().catch(console.error);
