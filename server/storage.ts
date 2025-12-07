import { eq, and, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  clients,
  files,
  formData,
  loginLogs,
  type User,
  type InsertUser,
  type Client,
  type InsertClient,
  type File,
  type InsertFile,
  type FormData,
  type InsertFormData,
  type LoginLog,
  type InsertLoginLog,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;

  // Client operations
  getClient(id: string): Promise<Client | undefined>;
  getAllClients(): Promise<Client[]>;
  createClient(client: InsertClient): Promise<Client>;
  updateClientDetails(clientId: string, details: any): Promise<Client | undefined>;

  // File operations
  getFile(id: string): Promise<File | undefined>;
  getFiles(filters?: { clientId?: string; type?: string; path?: string }): Promise<File[]>;
  createFile(file: InsertFile): Promise<File>;
  deleteFile(id: string): Promise<void>;

  // Form data operations
  getFormData(filters?: { type?: string; path?: string }): Promise<FormData[]>;
  createFormData(data: InsertFormData): Promise<FormData>;

  // Login log operations
  createLoginLog(log: InsertLoginLog): Promise<LoginLog>;
  getLoginLogs(userId?: string): Promise<LoginLog[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Client operations
  async getClient(id: string): Promise<Client | undefined> {
    const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
    return result[0];
  }

  async getAllClients(): Promise<Client[]> {
    return await db.select().from(clients);
  }

  async createClient(client: InsertClient): Promise<Client> {
    const result = await db.insert(clients).values(client).returning();
    return result[0];
  }

  async updateClientDetails(clientId: string, details: any): Promise<Client | undefined> {
    const result = await db
      .update(clients)
      .set({ details })
      .where(eq(clients.id, clientId))
      .returning();
    return result[0];
  }

  // File operations
  async getFile(id: string): Promise<File | undefined> {
    const result = await db.select().from(files).where(eq(files.id, id)).limit(1);
    return result[0];
  }

  async getFiles(filters?: { clientId?: string; type?: string; path?: string }): Promise<File[]> {
    if (!filters || Object.keys(filters).length === 0) {
      return await db.select().from(files).orderBy(desc(files.uploadedAt));
    }

    const conditions = [];
    if (filters.type) {
      conditions.push(eq(files.type, filters.type));
    }
    if (filters.path) {
      conditions.push(eq(files.path, filters.path));
    }

    if (conditions.length > 0) {
      return await db
        .select()
        .from(files)
        .where(and(...conditions))
        .orderBy(desc(files.uploadedAt));
    }

    return await db.select().from(files).orderBy(desc(files.uploadedAt));
  }

  async createFile(file: InsertFile): Promise<File> {
    const result = await db.insert(files).values(file).returning();
    return result[0];
  }

  async deleteFile(id: string): Promise<void> {
    await db.delete(files).where(eq(files.id, id));
  }

  // Form data operations
  async getFormData(filters?: { type?: string; path?: string }): Promise<FormData[]> {
    if (!filters || Object.keys(filters).length === 0) {
      return await db.select().from(formData).orderBy(desc(formData.submittedAt));
    }

    const conditions = [];
    if (filters.type) {
      conditions.push(eq(formData.type, filters.type));
    }
    if (filters.path) {
      conditions.push(eq(formData.path, filters.path));
    }

    if (conditions.length > 0) {
      return await db
        .select()
        .from(formData)
        .where(and(...conditions))
        .orderBy(desc(formData.submittedAt));
    }

    return await db.select().from(formData).orderBy(desc(formData.submittedAt));
  }

  async createFormData(data: InsertFormData): Promise<FormData> {
    const result = await db.insert(formData).values(data).returning();
    return result[0];
  }

  // Login log operations
  async createLoginLog(log: InsertLoginLog): Promise<LoginLog> {
    const result = await db.insert(loginLogs).values(log).returning();
    return result[0];
  }

  async getLoginLogs(userId?: string): Promise<LoginLog[]> {
    if (userId) {
      return await db
        .select()
        .from(loginLogs)
        .where(eq(loginLogs.userId, userId))
        .orderBy(desc(loginLogs.timestamp));
    }
    return await db.select().from(loginLogs).orderBy(desc(loginLogs.timestamp));
  }
}

export const storage = new DatabaseStorage();
