import { create } from 'zustand';
import { api, ApiError } from './api';

// --- Types ---

export type Role = 'admin' | 'reels' | 'graphics' | 'social_media' | 'sales' | 'client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  clientId?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  folderName: string;
  details?: ClientDetails;
}

export interface ClientDetails {
  logo?: string;
  doctorName?: string;
  photos?: { url: string; caption: string }[];
  speciality?: string;
  services?: string;
  contactNos?: string;
  address?: string;
  website?: string;
  communicationContacts?: string;
  additionalRemarks?: string;
}

export interface FileMetadata {
  id: string;
  name: string;
  type: string;
  url: string;
  size: string;
  uploadedBy: {
    name: string;
    role: Role;
    email: string;
  };
  uploadedAt: string;
  path: string;
}

export interface FormDataItem {
  id: string;
  type: 'podcast' | 'medical_camp' | 'reporting_meeting' | 'support' | 'suggestion' | 'rating';
  data: any;
  submittedBy: {
    name: string;
    role: Role;
  };
  submittedAt: string;
  path: string;
}

export interface LoginLog {
  id: string;
  userId: string;
  email: string;
  timestamp: string;
  ipAddress?: string;
}

// --- Store ---

interface AppState {
  currentUser: User | null;
  users: User[];
  clients: Client[];
  files: FileMetadata[];
  formData: FormDataItem[];
  loginLogs: LoginLog[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  
  // File/Data Actions
  loadFiles: (filters?: { type?: string; path?: string }) => Promise<void>;
  addFile: (file: Omit<FileMetadata, 'id'>) => Promise<void>;
  deleteFile: (fileId: string) => Promise<void>;
  
  loadFormData: (filters?: { type?: string; path?: string }) => Promise<void>;
  addFormData: (item: Omit<FormDataItem, 'id'>) => Promise<void>;
  
  // Admin Actions
  loadUsers: () => Promise<void>;
  createUser: (user: Omit<User, 'id'> & { password: string }) => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  
  loadClients: () => Promise<void>;
  createClient: (client: Omit<Client, 'id'>, password?: string) => Promise<void>;
  
  loadLoginLogs: (userId?: string) => Promise<void>;
  
  // Client Actions
  updateClientDetails: (clientId: string, details: ClientDetails) => Promise<void>;
  
  // Error handling
  clearError: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  users: [],
  clients: [],
  files: [],
  formData: [],
  loginLogs: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  checkAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      const user = await api.auth.me();
      set({ currentUser: user, isLoading: false });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        set({ currentUser: null, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    }
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const user = await api.auth.login(email, password);
      set({ currentUser: user, isLoading: false });
      return true;
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Login failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true, error: null });
      await api.auth.logout();
      set({ currentUser: null, users: [], clients: [], files: [], formData: [], loginLogs: [], isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Logout failed';
      set({ error: message, isLoading: false });
    }
  },

  loadFiles: async (filters) => {
    try {
      set({ isLoading: true, error: null });
      const files = await api.files.getAll(filters);
      set({ files, isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load files';
      set({ error: message, isLoading: false });
    }
  },

  addFile: async (file) => {
    try {
      set({ isLoading: true, error: null });
      const newFile = await api.files.create(file);
      set(state => ({ files: [...state.files, newFile], isLoading: false }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to add file';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  deleteFile: async (fileId) => {
    try {
      set({ isLoading: true, error: null });
      await api.files.delete(fileId);
      set(state => ({ files: state.files.filter(f => f.id !== fileId), isLoading: false }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to delete file';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  loadFormData: async (filters) => {
    try {
      set({ isLoading: true, error: null });
      const formData = await api.formData.getAll(filters);
      set({ formData, isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load form data';
      set({ error: message, isLoading: false });
    }
  },

  addFormData: async (item) => {
    try {
      set({ isLoading: true, error: null });
      const newItem = await api.formData.create(item);
      set(state => ({ formData: [...state.formData, newItem], isLoading: false }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to submit form data';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  loadUsers: async () => {
    try {
      set({ isLoading: true, error: null });
      const users = await api.users.getAll();
      set({ users, isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load users';
      set({ error: message, isLoading: false });
    }
  },

  createUser: async (user) => {
    try {
      set({ isLoading: true, error: null });
      const newUser = await api.users.create(user);
      set(state => ({ users: [...state.users, newUser], isLoading: false }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to create user';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateUser: async (id, updates) => {
    try {
      set({ isLoading: true, error: null });
      const updatedUser = await api.users.update(id, updates);
      set(state => ({
        users: state.users.map(u => u.id === id ? updatedUser : u),
        currentUser: state.currentUser?.id === id ? updatedUser : state.currentUser,
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to update user';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await api.users.delete(id);
      set(state => ({ users: state.users.filter(u => u.id !== id), isLoading: false }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to delete user';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  loadClients: async () => {
    try {
      set({ isLoading: true, error: null });
      const clients = await api.clients.getAll();
      set({ clients, isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load clients';
      set({ error: message, isLoading: false });
    }
  },

  createClient: async (client, password) => {
    try {
      set({ isLoading: true, error: null });
      const newClient = await api.clients.create({ ...client, password });
      set(state => ({ clients: [...state.clients, newClient], isLoading: false }));
      await get().loadUsers();
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to create client';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updateClientDetails: async (clientId, details) => {
    try {
      set({ isLoading: true, error: null });
      const updatedClient = await api.clients.updateDetails(clientId, details);
      set(state => ({
        clients: state.clients.map(c => c.id === clientId ? updatedClient : c),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to update client details';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  loadLoginLogs: async (userId) => {
    try {
      set({ isLoading: true, error: null });
      const loginLogs = await api.loginLogs.getAll(userId);
      set({ loginLogs, isLoading: false });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load login logs';
      set({ error: message, isLoading: false });
    }
  },
}));
