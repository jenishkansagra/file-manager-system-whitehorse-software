import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { Pool } from "pg";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { insertUserSchema, insertClientSchema, insertFileSchema, insertFormDataSchema } from "@shared/schema";
import type { User } from "@shared/schema";

const PgSession = connectPgSimple(session);

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.use(
    session({
      store: new PgSession({
        pool,
        tableName: "session",
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      },
    })
  );

  const requireAuth = async (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    
    req.user = user;
    next();
  };

  const requireRole = (...roles: string[]) => {
    return (req: any, res: any, next: any) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      next();
    };
  };

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;
      
      await storage.createLoginLog({
        userId: user.id,
        email: user.email,
        ipAddress: req.ip || req.connection.remoteAddress,
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: any, res) => {
    const { password: _, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  });

  app.get("/api/users", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error("Create user error:", error);
      res.status(400).json({ error: "Failed to create user" });
    }
  });

  app.patch("/api/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }

      const user = await storage.updateUser(id, updates);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Update user error:", error);
      res.status(400).json({ error: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteUser(id);
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  app.get("/api/clients", requireAuth, async (req: any, res) => {
    try {
      const clients = await storage.getAllClients();
      
      if (req.user.role === "client" && req.user.clientId) {
        const clientData = clients.filter(c => c.id === req.user.clientId);
        return res.json(clientData);
      }
      
      res.json(clients);
    } catch (error) {
      console.error("Get clients error:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.post("/api/clients", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const { password, ...clientData } = req.body;
      const validatedClientData = insertClientSchema.parse(clientData);
      
      const client = await storage.createClient(validatedClientData);

      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        await storage.createUser({
          name: client.name,
          email: client.email,
          password: hashedPassword,
          role: "client",
          clientId: client.id,
        });
      }

      res.status(201).json(client);
    } catch (error) {
      console.error("Create client error:", error);
      res.status(400).json({ error: "Failed to create client" });
    }
  });

  app.patch("/api/clients/:id/details", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { details } = req.body;

      if (req.user.role === "client" && req.user.clientId !== id) {
        return res.status(403).json({ error: "Cannot update other client's details" });
      }

      const client = await storage.updateClientDetails(id, details);
      
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }

      res.json(client);
    } catch (error) {
      console.error("Update client details error:", error);
      res.status(400).json({ error: "Failed to update client details" });
    }
  });

  app.get("/api/files", requireAuth, async (req: any, res) => {
    try {
      const { type, path } = req.query;
      
      const filters: any = {};
      if (type) filters.type = type as string;
      if (path) filters.path = path as string;

      let files = await storage.getFiles(filters);

      if (req.user.role === "client" && req.user.clientId) {
        const client = await storage.getClient(req.user.clientId);
        if (client) {
          files = files.filter(f => f.path.startsWith(client.folderName));
        }
      }

      res.json(files);
    } catch (error) {
      console.error("Get files error:", error);
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  app.post("/api/files", requireAuth, async (req: any, res) => {
    try {
      const fileData = insertFileSchema.parse(req.body);
      
      const file = await storage.createFile(fileData);
      res.status(201).json(file);
    } catch (error) {
      console.error("Create file error:", error);
      res.status(400).json({ error: "Failed to create file" });
    }
  });

  app.delete("/api/files/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      const file = await storage.getFile(id);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }

      if (req.user.role === "client") {
        return res.status(403).json({ error: "Clients cannot delete files" });
      }

      await storage.deleteFile(id);
      res.json({ message: "File deleted successfully" });
    } catch (error) {
      console.error("Delete file error:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  app.get("/api/form-data", requireAuth, async (req: any, res) => {
    try {
      const { type, path } = req.query;
      
      const filters: any = {};
      if (type) filters.type = type as string;
      if (path) filters.path = path as string;

      let formDataItems = await storage.getFormData(filters);

      if (req.user.role === "client" && req.user.clientId) {
        const client = await storage.getClient(req.user.clientId);
        if (client) {
          formDataItems = formDataItems.filter(f => 
            f.path.startsWith(client.folderName) ||
            (f.submittedBy as any)?.email === req.user.email
          );
        }
      }

      res.json(formDataItems);
    } catch (error) {
      console.error("Get form data error:", error);
      res.status(500).json({ error: "Failed to fetch form data" });
    }
  });

  app.post("/api/form-data", requireAuth, async (req: any, res) => {
    try {
      const formDataItem = insertFormDataSchema.parse(req.body);
      
      const data = await storage.createFormData(formDataItem);
      res.status(201).json(data);
    } catch (error) {
      console.error("Create form data error:", error);
      res.status(400).json({ error: "Failed to create form data" });
    }
  });

  app.get("/api/login-logs", requireAuth, requireRole("admin"), async (req, res) => {
    try {
      const { userId } = req.query;
      
      const logs = await storage.getLoginLogs(userId as string | undefined);
      res.json(logs);
    } catch (error) {
      console.error("Get login logs error:", error);
      res.status(500).json({ error: "Failed to fetch login logs" });
    }
  });

  return httpServer;
}
