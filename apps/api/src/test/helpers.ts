import bcrypt from "bcrypt";
import request from "supertest";
import type { Express } from "express";
import { prisma } from "../db.js";
import { encryptSecret, last4 } from "../lib/crypto.js";
import { createApp } from "../app.js";
import { getCsrfCookieName } from "../middleware/csrf.js";
import { getSessionCookieName } from "../middleware/auth.js";

export function app(): Express {
  return createApp();
}

export async function createUser(input: {
  email: string;
  role: "CLIENT" | "FREELANCER";
  name?: string;
  password?: string;
  withBank?: boolean;
}) {
  const passwordHash = await bcrypt.hash(input.password ?? "Password123!", 12);
  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      name: input.name ?? input.email,
      role: input.role,
      passwordHash,
    },
  });
  if (input.withBank) {
    await prisma.bankDetails.create({
      data: {
        userId: user.id,
        accountHolderName: user.name,
        accountNumberEnc: encryptSecret("123456789012"),
        accountNumberLast4: last4("123456789012"),
        ifsc: "HDFC0001234",
        bankName: "HDFC Bank",
      },
    });
  }
  return user;
}

export async function csrfHeaders(agent: ReturnType<typeof request.agent>) {
  const res = await agent.get("/api/csrf");
  const token = res.body.csrfToken as string;
  return { "x-csrf-token": token };
}

export async function authedAgent(a: Express, email: string, password = "Password123!") {
  const agent = request.agent(a);
  const headers = await csrfHeaders(agent);
  const login = await agent.post("/api/auth/login").set(headers).send({ email, password });
  if (login.status >= 400) {
    throw new Error(`login failed: ${login.status} ${JSON.stringify(login.body)}`);
  }
  return agent;
}

export { getSessionCookieName, getCsrfCookieName };