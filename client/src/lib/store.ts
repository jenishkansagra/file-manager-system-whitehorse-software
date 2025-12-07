import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// --- Types ---

export type Role = 'admin' | 'reels' | 'graphics' | 'social_media' | 'sales' | 'client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  clientId?: string; // If role is client
  password?: string; // Mock password storage
}

export interface Client {
  id: string;
  name: string;
  email: string;
  folderName: string; // The root folder name for this client
  // Client Details Form Data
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
  url: string; // Mock URL
  size: string;
  uploadedBy: {
    name: string;
    role: Role;
    email: string;
  };
  uploadedAt: string;
  path: string; // e.g., "ClientName/2024/January/Reels"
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

// --- Store ---

interface AppState {
  currentUser: User | null;
  users: User[];
  clients: Client[];
  files: FileMetadata[];
  formData: FormDataItem[];
  
  // Actions
  login: (email: string, password?: string) => boolean; // Simplified login
  logout: () => void;
  
  // File/Data Actions
  addFile: (file: FileMetadata) => void;
  deleteFile: (fileId: string) => void;
  addFormData: (item: FormDataItem) => void;
  
  // Admin Actions
  createUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  createClient: (client: Client, password?: string) => void;
  
  // Client Actions
  updateClientDetails: (clientId: string, details: ClientDetails) => void;
}

// Initial Mock Data
const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'Dr. Smith Clinic', email: 'smith@clinic.com', folderName: 'Dr_Smith_Clinic' },
  { id: 'c2', name: 'Wellness Center', email: 'info@wellness.com', folderName: 'Wellness_Center' },
];

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@agency.com', role: 'admin', password: '123' },
  { id: 'u2', name: 'Reels Creator', email: 'reels@agency.com', role: 'reels', password: '123' },
  { id: 'u3', name: 'Graphics Designer', email: 'graphics@agency.com', role: 'graphics', password: '123' },
  { id: 'u4', name: 'Social Manager', email: 'social@agency.com', role: 'social_media', password: '123' },
  { id: 'u5', name: 'Sales Rep', email: 'sales@agency.com', role: 'sales', password: '123' },
  { id: 'u6', name: 'Dr. Smith', email: 'smith@clinic.com', role: 'client', clientId: 'c1', password: '123' },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: MOCK_USERS,
      clients: MOCK_CLIENTS,
      files: [],
      formData: [],

      login: (email, password) => {
        const user = get().users.find(u => u.email === email);
        // For prototype, we accept if password matches or if no password provided (legacy/demo mode)
        // In real app, strict password check
        if (user) {
           if (password && user.password && user.password !== password) {
               return false;
           }
           set({ currentUser: user });
           return true;
        }
        return false;
      },

      logout: () => set({ currentUser: null }),

      addFile: (file) => set(state => ({ files: [...state.files, file] })),
      
      deleteFile: (fileId) => set(state => ({ files: state.files.filter(f => f.id !== fileId) })),

      addFormData: (item) => set(state => ({ formData: [...state.formData, item] })),

      createUser: (user) => set(state => ({ users: [...state.users, user] })),

      updateUser: (id, updates) => set(state => ({
        users: state.users.map(u => u.id === id ? { ...u, ...updates } : u),
        // Update current user if it's the same person
        currentUser: state.currentUser?.id === id ? { ...state.currentUser, ...updates } : state.currentUser
      })),

      deleteUser: (id) => set(state => ({ users: state.users.filter(u => u.id !== id) })),

      createClient: (client, password) => {
        const newUser: User = {
            id: Math.random().toString(),
            name: client.name,
            email: client.email,
            role: 'client',
            clientId: client.id,
            password: password || '123' // Default password
        };
        set(state => ({ 
            clients: [...state.clients, client],
            users: [...state.users, newUser]
        }));
      },

      updateClientDetails: (clientId, details) => set(state => ({
        clients: state.clients.map(c => c.id === clientId ? { ...c, details: { ...c.details, ...details } } : c)
      })),

    }),
    {
      name: 'agency-app-storage',
    }
  )
);
