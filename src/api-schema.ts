// ─── API Schema Definition ────────────────────────────────────────────────────

export type ApiSchema = {
  "/users": {
    GET: {
      query: {
        page?: number;
        limit?: number;
        search?: string;
      };
      response: {
        id: number;
        name: string;
        email: string;
      }[];
    };
    POST: {
      body: {
        name: string;
        email: string;
      };
      response: {
        id: number;
        name: string;
        email: string;
      };
    };
  };

  "/users/:id": {
    GET: {
      params: {
        id: string;
      };
      response: {
        id: number;
        name: string;
        email: string;
      };
    };
    PATCH: {
      params: {
        id: string;
      };
      body: {
        name?: string;
        email?: string;
      };
      response: {
        id: number;
        name?: string;
        email?: string;
      };
    };
    DELETE: {
      params: {
        id: string;
      };
      response: {
        success: boolean;
      };
    };
  };

  "/posts": {
    GET: {
      query: {
        page?: number;
        limit?: number;
        authorId?: number;
      };
      response: {
        id: number;
        title: string;
        authorId: number;
      }[];
    };
    POST: {
      body: {
        title: string;
        authorId: number;
      };
      response: {
        id: number;
        title: string;
        authorId: number;
      };
    };
  };

  "/posts/:postId": {
    GET: {
      params: {
        postId: string;
      };
      response: {
        id: number;
        title: string;
        authorId: number;
      };
    };
    DELETE: {
      params: {
        postId: string;
      };
      response: {
        success: boolean;
      };
    };
  };
};
