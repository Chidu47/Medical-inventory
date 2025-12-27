import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@medical.com" },
    update: {},
    create: {
      email: "admin@medical.com",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
    },
  });
  console.log("✅ Created admin user:", admin.email);

  // Create pharmacist user
  const pharmacistPassword = await bcrypt.hash("pharmacist123", 10);
  const pharmacist = await prisma.user.upsert({
    where: { email: "pharmacist@medical.com" },
    update: {},
    create: {
      email: "pharmacist@medical.com",
      password: pharmacistPassword,
      name: "Pharmacist User",
      role: "PHARMACIST",
    },
  });
  console.log("✅ Created pharmacist user:", pharmacist.email);

  // Create staff user
  const staffPassword = await bcrypt.hash("staff123", 10);
  const staff = await prisma.user.upsert({
    where: { email: "staff@medical.com" },
    update: {},
    create: {
      email: "staff@medical.com",
      password: staffPassword,
      name: "Staff User",
      role: "STAFF",
    },
  });
  console.log("✅ Created staff user:", staff.email);

  // Create sample medicines
  const paracetamol = await prisma.medicine.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "Paracetamol",
      brand: "Crocin",
      batchNo: "PCM-2024-001",
      expiryDate: new Date("2025-12-31"),
      tabletsPerStrip: 10,
      stripsPerBox: 10,
      pricePerTablet: 2.5,
      totalTablets: 500, // 5 boxes worth
    },
  });
  console.log("✅ Created medicine:", paracetamol.name);

  const amoxicillin = await prisma.medicine.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000002",
      name: "Amoxicillin",
      brand: "Amoxil",
      batchNo: "AMX-2024-002",
      expiryDate: new Date("2025-06-30"),
      tabletsPerStrip: 10,
      stripsPerBox: 5,
      pricePerTablet: 5.0,
      totalTablets: 250, // 5 boxes worth
    },
  });
  console.log("✅ Created medicine:", amoxicillin.name);

  console.log("🎉 Seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
