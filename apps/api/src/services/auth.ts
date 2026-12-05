import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { googleAuthSchema, loginSchema, registerSchema, bankDetailsSchema } from "@paypact/shared";
import type { User } from "@prisma/client";
import { prisma } from "../db.js";
import { config } from "../config.js";
import { AppError, badRequest, conflict, unauthorized, forbidden } from "../lib/errors.js";
import { encryptSecret, last4 } from "../lib/crypto.js";

const BCRYPT_COST = 12;
const googleAuthClient = new OAuth2Client();

export type AuthUser = Omit<User, "passwordHash" | "googleSub">;

export function toPublicUser(user: User): AuthUser {
  const { passwordHash: _, googleSub: __, ...rest } = user;
  return rest;
}

export async function register(raw: unknown) {
  const data = registerSchema.parse(raw);
  const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (existing) throw badRequest("Email already registered", "EMAIL_TAKEN");
  const passwordHash = await bcrypt.hash(data.password, BCRYPT_COST);
  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      passwordHash,
      name: data.name,
      role: data.role,
    },
  });
  return toPublicUser(user);
}

export async function login(raw: unknown) {
  const data = loginSchema.parse(raw);
  const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (!user?.passwordHash) throw unauthorized("Invalid credentials");
  const ok = await bcrypt.compare(data.password, user.passwordHash);
  if (!ok) throw unauthorized("Invalid credentials");
  return toPublicUser(user);
}

export async function loginWithGoogle(raw: unknown) {
  const data = googleAuthSchema.parse(raw);
  if (!config.googleClientId) {
    throw new AppError(503, "GOOGLE_NOT_CONFIGURED", "Google sign-in is not configured on this server.");
  }

  const ticket = await googleAuthClient.verifyIdToken({
    idToken: data.credential,
    audience: config.googleClientId,
  });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw unauthorized("Google could not verify this account.");
  }

  const googleSub = payload.sub;
  const email = payload.email.toLowerCase();
  const linkedUser = await prisma.user.findUnique({ where: { googleSub } });
  if (linkedUser) return toPublicUser(linkedUser);

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    if (existingUser.googleSub) {
      throw conflict("This email is linked to a different Google account.", "GOOGLE_ACCOUNT_CONFLICT");
    }

    const isGoogleAuthoritativeForEmail = email.endsWith("@gmail.com") || Boolean(payload.hd);
    if (!isGoogleAuthoritativeForEmail) {
      throw conflict(
        "This email already has an account. Contact support to connect Google sign-in.",
        "GOOGLE_ACCOUNT_LINK_REQUIRED",
      );
    }

    const user = await prisma.user.update({
      where: { id: existingUser.id },
      data: { googleSub },
    });
    return toPublicUser(user);
  }

  if (!data.role) {
    throw badRequest("Choose Client or Freelancer when creating a new account.", "ROLE_REQUIRED");
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: payload.name?.trim().slice(0, 120) || email.split("@")[0],
      role: data.role,
      googleSub,
      passwordHash: null,
    },
  });
  return toPublicUser(user);
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn } as jwt.SignOptions,
  );
}

export function verifyToken(token: string): { sub: string; role: string; email: string } {
  try {
    return jwt.verify(token, config.jwtSecret) as {
      sub: string;
      role: string;
      email: string;
    };
  } catch {
    throw unauthorized("Invalid session");
  }
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw unauthorized();
  return user;
}

export async function upsertBankDetails(user: User, raw: unknown) {
  if (user.role !== "FREELANCER") throw forbidden("Only freelancers can set bank details");
  const data = bankDetailsSchema.parse(raw);
  const enc = encryptSecret(data.accountNumber);
  const bank = await prisma.bankDetails.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      accountHolderName: data.accountHolderName,
      accountNumberEnc: enc,
      accountNumberLast4: last4(data.accountNumber),
      ifsc: data.ifsc.toUpperCase(),
      bankName: data.bankName,
    },
    update: {
      accountHolderName: data.accountHolderName,
      accountNumberEnc: enc,
      accountNumberLast4: last4(data.accountNumber),
      ifsc: data.ifsc.toUpperCase(),
      bankName: data.bankName,
    },
  });
  return {
    accountHolderName: bank.accountHolderName,
    accountNumberLast4: bank.accountNumberLast4,
    ifsc: bank.ifsc,
    bankName: bank.bankName,
  };
}