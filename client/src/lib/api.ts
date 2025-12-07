import type { User, Client, FileMetadata, FormDataItem } from './store';

const API_BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiError(response.status, error.error || 'Request failed');
  }
  return response.json();
}

export const api = {
  auth: {
    login: async (email: string, password: string): Promise<User> => {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });
      return handleResponse<User>(response);
    },

    logout: async (): Promise<void> => {
      const response = await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      await handleResponse(response);
    },

    me: async (): Promise<User> => {
      const response = await fetch(`${API_BASE}/auth/me`, {
        credentials: 'include',
      });
      return handleResponse<User>(response);
    },
  },

  users: {
    getAll: async (): Promise<Omit<User, 'password'>[]> => {
      const response = await fetch(`${API_BASE}/users`, {
        credentials: 'include',
      });
      return handleResponse(response);
    },

    create: async (userData: Omit<User, 'id'>): Promise<Omit<User, 'password'>> => {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
        credentials: 'include',
      });
      return handleResponse(response);
    },

    update: async (id: string, updates: Partial<User>): Promise<Omit<User, 'password'>> => {
      const response = await fetch(`${API_BASE}/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
        credentials: 'include',
      });
      return handleResponse(response);
    },

    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_BASE}/users/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      await handleResponse(response);
    },
  },

  clients: {
    getAll: async (): Promise<Client[]> => {
      const response = await fetch(`${API_BASE}/clients`, {
        credentials: 'include',
      });
      return handleResponse(response);
    },

    create: async (clientData: Omit<Client, 'id'> & { password?: string }): Promise<Client> => {
      const response = await fetch(`${API_BASE}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData),
        credentials: 'include',
      });
      return handleResponse(response);
    },

    updateDetails: async (id: string, details: any): Promise<Client> => {
      const response = await fetch(`${API_BASE}/clients/${id}/details`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ details }),
        credentials: 'include',
      });
      return handleResponse(response);
    },
  },

  files: {
    getAll: async (filters?: { type?: string; path?: string }): Promise<FileMetadata[]> => {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.path) params.append('path', filters.path);
      
      const response = await fetch(`${API_BASE}/files?${params}`, {
        credentials: 'include',
      });
      return handleResponse(response);
    },

    create: async (fileData: Omit<FileMetadata, 'id'>): Promise<FileMetadata> => {
      const response = await fetch(`${API_BASE}/files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fileData),
        credentials: 'include',
      });
      return handleResponse(response);
    },

    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_BASE}/files/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      await handleResponse(response);
    },
  },

  formData: {
    getAll: async (filters?: { type?: string; path?: string }): Promise<FormDataItem[]> => {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.path) params.append('path', filters.path);
      
      const response = await fetch(`${API_BASE}/form-data?${params}`, {
        credentials: 'include',
      });
      return handleResponse(response);
    },

    create: async (formData: Omit<FormDataItem, 'id'>): Promise<FormDataItem> => {
      const response = await fetch(`${API_BASE}/form-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include',
      });
      return handleResponse(response);
    },
  },

  loginLogs: {
    getAll: async (userId?: string): Promise<any[]> => {
      const params = userId ? `?userId=${userId}` : '';
      const response = await fetch(`${API_BASE}/login-logs${params}`, {
        credentials: 'include',
      });
      return handleResponse(response);
    },
  },
};

export { ApiError };
