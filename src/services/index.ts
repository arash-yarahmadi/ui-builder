// src/sdk/apiClient.ts

export interface ApiClientOptions {
  baseUrl?: string;
  headers?: Record<string, string>;
}

export class ApiClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? "https://api.dev.saasbase.io/platform/v1";
    this.headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: this.headers,
      ...options,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || res.statusText);
    }

    return (await res.json()) as T;
  }

  // ----- CRUD for a resource -----
  async getAll<T>(resource: string): Promise<T[]> {
    return this.request<T[]>(`/${resource}`, { method: "GET" });
  }

  async getById<T>(resource: string, id: string | number): Promise<T> {
    return this.request<T>(`/${resource}/${id}`);
  }

  async create<T>(resource: string, data: Record<string, unknown>): Promise<T> {
    return this.request<T>(`/${resource}`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update<T>(
    resource: string,
    id: string | number,
    data: Record<string, unknown>
  ): Promise<T> {
    return this.request<T>(`/${resource}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete(resource: string, id: string | number): Promise<void> {
    await this.request<void>(`/${resource}/${id}`, {
      method: "DELETE",
    });
  }
}
