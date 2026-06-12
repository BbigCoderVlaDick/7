import {
  ApiSchema,
  HttpMethod,
  Middleware,
  MethodsOf,
  PathsOf,
  RequestConfig,
  ResponseOf,
} from "./types";
import { buildQuery, buildUrl, validateConfig } from "./utils";

type InternalConfig = {
  params?: Record<string, string>;
  query?: Record<string, unknown>;
  body?: Record<string, unknown>;
};

export class ApiClient<TSchema extends ApiSchema> {
  private readonly baseUrl: string;
  private readonly middlewares: Middleware[] = [];

  constructor(baseUrl: string = "") {
    this.baseUrl = baseUrl;
  }

  use(middleware: Middleware): this {
    this.middlewares.push(middleware);
    return this;
  }

  async request<
    TPath extends PathsOf<TSchema>,
    TMethod extends MethodsOf<TSchema, TPath>
  >(
    path: TPath,
    method: TMethod,
    config: RequestConfig<TSchema[TPath][TMethod]>
  ): Promise<ResponseOf<TSchema, TPath, TMethod>> {
    const internalConfig = config as unknown as InternalConfig;

    validateConfig(String(path), String(method), config as Record<string, unknown>);

    let url = this.baseUrl + String(path);
    if (internalConfig.params) {
      url = this.baseUrl + buildUrl(String(path), internalConfig.params as never);
    }
    if (internalConfig.query) {
      url += buildQuery(
        internalConfig.query as Record<string, string | number | boolean>
      );
    }

    const requestContext = {
      path: String(path),
      method: method as HttpMethod,
      config: config as Record<string, unknown>,
    };

    for (const mw of this.middlewares) {
      if (mw.beforeRequest) await mw.beforeRequest(requestContext);
    }

    let responseData: unknown;

    try {
      // Simulated response for demo (no live server available)
      responseData = simulateResponse(String(path), String(method), internalConfig);
      console.log(`  [${String(method)}] ${url}`);
      console.log(`  ← ${JSON.stringify(responseData)}`);
    } catch (error) {
      for (const mw of this.middlewares) {
        if (mw.onError) await mw.onError(error, requestContext);
      }
      throw error;
    }

    for (const mw of this.middlewares) {
      if (mw.afterResponse) {
        await mw.afterResponse({ ...requestContext, response: responseData });
      }
    }

    return responseData as ResponseOf<TSchema, TPath, TMethod>;
  }
}

export function createApiClient<TSchema extends ApiSchema>(
  baseUrl: string = ""
): ApiClient<TSchema> {
  return new ApiClient<TSchema>(baseUrl);
}

function simulateResponse(path: string, method: string, config: InternalConfig): unknown {
  if (path === "/users" && method === "GET") {
    return [
      { id: 1, name: "Alice", email: "alice@example.com" },
      { id: 2, name: "Bob", email: "bob@example.com" },
      { id: 3, name: "Charlie", email: "charlie@example.com" },
    ];
  }
  if (path === "/users" && method === "POST") {
    const body = config.body as { name: string; email: string };
    return { id: 42, name: body.name, email: body.email };
  }
  if (path === "/users/:id" && method === "GET") {
    const id = config.params?.["id"] ?? "?";
    return { id: Number(id), name: "Alice", email: "alice@example.com" };
  }
  if (path === "/users/:id" && method === "PATCH") {
    const body = config.body as { name?: string; email?: string };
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
    const body = config.body as { title: string; authorId: number };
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
