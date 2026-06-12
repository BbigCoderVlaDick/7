"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiClient = void 0;
exports.createApiClient = createApiClient;
const utils_1 = require("./utils");
class ApiClient {
    constructor(baseUrl = "") {
        this.middlewares = [];
        this.baseUrl = baseUrl;
    }
    use(middleware) {
        this.middlewares.push(middleware);
        return this;
    }
    async request(path, method, config) {
        const internalConfig = config;
        (0, utils_1.validateConfig)(String(path), String(method), config);
        let url = this.baseUrl + String(path);
        if (internalConfig.params) {
            url = this.baseUrl + (0, utils_1.buildUrl)(String(path), internalConfig.params);
        }
        if (internalConfig.query) {
            url += (0, utils_1.buildQuery)(internalConfig.query);
        }
        const requestContext = {
            path: String(path),
            method: method,
            config: config,
        };
        for (const mw of this.middlewares) {
            if (mw.beforeRequest)
                await mw.beforeRequest(requestContext);
        }
        let responseData;
        try {
            // Simulated response for demo (no live server available)
            responseData = simulateResponse(String(path), String(method), internalConfig);
            console.log(`  [${String(method)}] ${url}`);
            console.log(`  ← ${JSON.stringify(responseData)}`);
        }
        catch (error) {
            for (const mw of this.middlewares) {
                if (mw.onError)
                    await mw.onError(error, requestContext);
            }
            throw error;
        }
        for (const mw of this.middlewares) {
            if (mw.afterResponse) {
                await mw.afterResponse({ ...requestContext, response: responseData });
            }
        }
        return responseData;
    }
}
exports.ApiClient = ApiClient;
function createApiClient(baseUrl = "") {
    return new ApiClient(baseUrl);
}
function simulateResponse(path, method, config) {
    if (path === "/users" && method === "GET") {
        return [
            { id: 1, name: "Alice", email: "alice@example.com" },
            { id: 2, name: "Bob", email: "bob@example.com" },
            { id: 3, name: "Charlie", email: "charlie@example.com" },
        ];
    }
    if (path === "/users" && method === "POST") {
        const body = config.body;
        return { id: 42, name: body.name, email: body.email };
    }
    if (path === "/users/:id" && method === "GET") {
        const id = config.params?.["id"] ?? "?";
        return { id: Number(id), name: "Alice", email: "alice@example.com" };
    }
    if (path === "/users/:id" && method === "PATCH") {
        const body = config.body;
        return { id: Number(config.params?.["id"]), ...body };
    }
    if (path === "/users/:id" && method === "DELETE") {
        return { success: true };
    }
    if (path === "/posts" && method === "GET") {
        return [
            { id: 1, title: "Hello TypeScript", authorId: 1 },
            { id: 2, title: "Advanced Types", authorId: 2 },
        ];
    }
    if (path === "/posts" && method === "POST") {
        const body = config.body;
        return { id: 100, title: body.title, authorId: body.authorId };
    }
    if (path === "/posts/:postId" && method === "GET") {
        return { id: Number(config.params?.["postId"]), title: "Hello TypeScript", authorId: 1 };
    }
    if (path === "/posts/:postId" && method === "DELETE") {
        return { success: true };
    }
    return {};
}
