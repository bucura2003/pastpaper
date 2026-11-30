import { config } from "dotenv";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

config({ path: ".env.local" });
config();
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@pastpaper.ai";
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? "change-me-now", 10) },
  });
  if ((await prisma.pastPaper.count()) === 0) {
    await prisma.pastPaper.createMany({
      data: [
        { title: "P6 Mathematics 2023", level: "PRIMARY", subject: "Mathematics", year: 2023, fileUrl: "#", isFree: true },
        { title: "S3 Physics 2023", level: "OLEVEL", subject: "Physics", year: 2023, fileUrl: "#", isFree: true },
        { title: "S6 Chemistry 2023", level: "ALEVEL", subject: "Chemistry", year: 2023, fileUrl: "#", isFree: true },
        { title: "S6 Biology 2022", level: "ALEVEL", subject: "Biology", year: 2022, fileUrl: "#", isFree: false },
      ],
    });
  }
  console.log("Seeded. Replace fileUrl '#' with real PDF links from the admin/storage.");
}
main().finally(() => prisma.$disconnect());
