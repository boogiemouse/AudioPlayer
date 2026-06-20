import type { Track } from '../types';

const BASE_URL = 'http://localhost:8000/api';

export class API {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: { method?: string; body?: string; headers?: Record<string, string> } = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  async register(username: string, password: string) {
    return this.request<{ message: string; user: { username: string } }>('/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async login(username: string, password: string) {
    return this.request<{ message: string; token: string }>('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getTracks(): Promise<Track[]> {
    return this.request<Track[]>('/tracks');
  }

  async getFavorites(): Promise<Track[]> {
    return this.request<Track[]>('/favorites');
  }

  async addToFavorites(trackId: number) {
    return this.request<{ message: string }>('/favorites', {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    });
  }

  async removeFromFavorites(trackId: number) {
    return this.request<{ message: string }>('/favorites', {
      method: 'DELETE',
      body: JSON.stringify({ trackId }),
    });
  }
}
