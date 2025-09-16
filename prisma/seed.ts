import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed process...");

  // Clean up existing data (optional)
  console.log("Cleaning up existing data...");
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  // Create permissions
  console.log("Creating permissions...");
  const permissions = await Promise.all([
    prisma.permission.create({ data: { name: "post:read" } }),
    prisma.permission.create({ data: { name: "post:create" } }),
    prisma.permission.create({ data: { name: "post:update" } }),
    prisma.permission.create({ data: { name: "post:delete" } }),
  ]);

  // Create roles
  console.log("Creating roles...");
  const [adminRole, guestRole] = await Promise.all([
    prisma.role.create({
      data: {
        name: "ADMIN",
        permissions: {
          connect: permissions.map((permission) => ({ id: permission.id })),
        },
      },
    }),
    prisma.role.create({
      data: {
        name: "GUEST",
        permissions: {
          connect: [
            { id: permissions.find((p) => p.name === "post:read")!.id },
          ],
        },
      },
    }),
  ]);

  // Create users
  console.log("Creating users...");
  const [adminUser, guestUser] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@example.com",
        name: "Admin User",
        roles: {
          connect: [{ id: adminRole.id }],
        },
      },
    }),
    prisma.user.create({
      data: {
        email: "guest@example.com",
        name: "Guest User",
        roles: {
          connect: [{ id: guestRole.id }],
        },
      },
    }),
  ]);

  console.log("Seed completed successfully!");
  console.log(`Admin user created with email: ${adminUser.email}`);
  console.log(`Guest user created with email: ${guestUser.email}`);
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
