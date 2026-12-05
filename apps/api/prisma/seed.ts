import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { encryptSecret, last4 } from "../src/lib/crypto.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.ledgerEntry.deleteMany();
  await prisma.projectEvent.deleteMany();
  await prisma.idempotencyKey.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.bankDetails.deleteMany();
  await prisma.processedEvent.deleteMany();
  await prisma.waitlistEntry.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 12);

  const client = await prisma.user.create({
    data: {
      email: "client@paypact.dev",
      name: "Demo Client",
      role: "CLIENT",
      passwordHash,
    },
  });

  const freelancer = await prisma.user.create({
    data: {
      email: "freelancer@paypact.dev",
      name: "Demo Freelancer",
      role: "FREELANCER",
      passwordHash,
    },
  });

  await prisma.bankDetails.create({
    data: {
      userId: freelancer.id,
      accountHolderName: "Demo Freelancer",
      accountNumberEnc: encryptSecret("123456789012"),
      accountNumberLast4: last4("123456789012"),
      ifsc: "HDFC0001234",
      bankName: "HDFC Bank",
    },
  });

  const project = await prisma.project.create({
    data: {
      title: "Brand website redesign",
      description: "Funded demo project with two milestones",
      status: "FUNDED",
      totalAmountPaise: 100000n,
      clientId: client.id,
      freelancerId: freelancer.id,
      providerPaymentId: "pay_seed_demo",
      milestones: {
        create: [
          {
            title: "Wireframes",
            description: "Desktop and mobile wireframes",
            amountPaise: 40000n,
            orderIndex: 0,
            status: "FUNDED",
          },
          {
            title: "Final UI",
            description: "High-fidelity screens",
            amountPaise: 60000n,
            orderIndex: 1,
            status: "FUNDED",
          },
        ],
      },
      ledgerEntries: {
        create: {
          type: "FUND_RECEIVED",
          amountPaise: 100000n,
          providerRef: "pay_seed_demo",
        },
      },
      events: {
        create: [
          {
            actorId: client.id,
            type: "PROJECT_CREATED",
            message: 'Project "Brand website redesign" created',
          },
          {
            type: "PROJECT_FUNDED",
            message: "Project funded before work starts",
          },
        ],
      },
    },
  });

  console.log("Seeded users: client@paypact.dev / freelancer@paypact.dev (Password123!)");
  console.log("Seeded funded project:", project.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });