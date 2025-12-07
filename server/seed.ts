import { db } from "./db";
import { users, clients } from "@shared/schema";
import bcrypt from "bcrypt";

async function seed() {
  console.log("Seeding database...");

  // Create clients
  const clientsData = [
    { name: "Dr. Smith Clinic", email: "smith@clinic.com", folderName: "Dr_Smith_Clinic" },
    { name: "Wellness Center", email: "info@wellness.com", folderName: "Wellness_Center" },
  ];

  const insertedClients = await db.insert(clients).values(clientsData).returning();
  console.log(`Created ${insertedClients.length} clients`);

  // Create users
  const password = await bcrypt.hash("123", 10);
  
  const usersData = [
    { name: "Admin User", email: "admin@agency.com", password, role: "admin" as const },
    { name: "Reels Creator", email: "reels@agency.com", password, role: "reels" as const },
    { name: "Graphics Designer", email: "graphics@agency.com", password, role: "graphics" as const },
    { name: "Social Manager", email: "social@agency.com", password, role: "social_media" as const },
    { name: "Sales Rep", email: "sales@agency.com", password, role: "sales" as const },
    { name: "Dr. Smith", email: "smith@clinic.com", password, role: "client" as const, clientId: insertedClients[0].id },
  ];

  const insertedUsers = await db.insert(users).values(usersData).returning();
  console.log(`Created ${insertedUsers.length} users`);

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
