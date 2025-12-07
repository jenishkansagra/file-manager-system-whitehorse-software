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
  login: (email: string, role?: Role) => void; // Simplified login for prototype
  logout: () => void;
  addFile: (file: FileMetadata) => void;
  deleteFile: (fileId: string) => void;
  addFormData: (item: FormDataItem) => void;
  createClient: (client: Client) => void;
  updateClientDetails: (clientId: string, details: ClientDetails) => void;
}

// Initial Mock Data
const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'Dr. Smith Clinic', email: 'smith@clinic.com', folderName: 'Dr_Smith_Clinic' },
  { id: 'c2', name: 'Wellness Center', email: 'info@wellness.com', folderName: 'Wellness_Center' },
];

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@agency.com', role: 'admin' },
  { id: 'u2', name: 'Reels Creator', email: 'reels@agency.com', role: 'reels' },
  { id: 'u3', name: 'Graphics Designer', email: 'graphics@agency.com', role: 'graphics' },
  { id: 'u4', name: 'Social Manager', email: 'social@agency.com', role: 'social_media' },
  { id: 'u5', name: 'Sales Rep', email: 'sales@agency.com', role: 'sales' },
  { id: 'u6', name: 'Dr. Smith', email: 'smith@clinic.com', role: 'client', clientId: 'c1' },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: MOCK_USERS,
      clients: MOCK_CLIENTS,
      files: [],
      formData: [],

      login: (email, role) => {
        const user = get().users.find(u => u.email === email);
        if (user) {
          set({ currentUser: user });
        } else if (role && email) {
             // Auto create for demo if not exists and role provided (mostly for testing)
             const newUser = { id: Math.random().toString(), name: email.split('@')[0], email, role };
             set(state => ({ currentUser: newUser, users: [...state.users, newUser] }));
        }
      },

      logout: () => set({ currentUser: null }),

      addFile: (file) => set(state => ({ files: [...state.files, file] })),
      
      deleteFile: (fileId) => set(state => ({ files: state.files.filter(f => f.id !== fileId) })),

      addFormData: (item) => set(state => ({ formData: [...state.formData, item] })),

      createClient: (client) => {
        // Also create a user for this client
        const newUser: User = {
            id: Math.random().toString(),
            name: client.name,
            email: client.email,
            role: 'client',
            clientId: client.id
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
