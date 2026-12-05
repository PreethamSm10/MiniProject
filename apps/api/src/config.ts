import "dotenv/config";

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

const databaseUrl =
  process.env.DATABASE_URL ??
  (isProduction ? "" : "postgresql://paypact:paypact@localhost:5432/paypact");
const jwtSecret =
  process.env.JWT_SECRET ??
  (isProduction ? "" : "dev-jwt-secret-change-me-please-32chars");
const bankEncryptionKey =
  process.env.BANK_ENCRYPTION_KEY ??
  (isProduction
    ? ""
    : "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef");
const corsOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const payoutsEnabled = (process.env.PAYOUTS_ENABLED ?? "false").toLowerCase() === "true";
const cookieSecure =
  (process.env.COOKIE_SECURE ?? (isProduction ? "true" : "false")).toLowerCase() === "true";
const cookieDomain = (process.env.COOKIE_DOMAIN ?? "").trim();
const appUrl = process.env.APP_URL ?? "http://localhost:5173";
const siteUrl = process.env.SITE_URL ?? "http://localhost:5174";
const apiUrl = process.env.API_URL ?? "http://localhost:3001";
const googleClientId = process.env.GOOGLE_CLIENT_ID ?? "";

if (isProduction) {
  if (!databaseUrl) throw new Error("DATABASE_URL is required in production");
  if (jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }
  if (!/^[\da-f]{64}$/i.test(bankEncryptionKey)) {
    throw new Error("BANK_ENCRYPTION_KEY must be 64 hexadecimal characters in production");
  }
  if (!cookieSecure) throw new Error("COOKIE_SECURE must be true in production");

  const secureUrl = (value: string) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !["localhost", "127.0.0.1"].includes(url.hostname);
    } catch {
      return false;
    }
  };
  if (corsOrigins.length === 0 || corsOrigins.some((origin) => !secureUrl(origin))) {
    throw new Error("CORS_ORIGINS must contain only HTTPS origins in production");
  }
  if (![appUrl, siteUrl, apiUrl].every(secureUrl)) {
    throw new Error("APP_URL, SITE_URL, and API_URL must be HTTPS URLs in production");
  }
  const domain = cookieDomain.replace(/^\./, "").toLowerCase();
  if (!domain || !/^[a-z0-9.-]+$/.test(domain)) {
    throw new Error("COOKIE_DOMAIN must be the shared registrable domain in production");
  }
  const belongsToCookieDomain = (value: string) => {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === domain || hostname.endsWith(`.${domain}`);
  };
  if (![appUrl, siteUrl, apiUrl, ...corsOrigins].every(belongsToCookieDomain)) {
    throw new Error("App, site, API, and CORS hosts must share COOKIE_DOMAIN");
  }
  if (payoutsEnabled && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
    throw new Error("Razorpay credentials are required when payouts are enabled");
  }
  if (Boolean(process.env.RAZORPAY_KEY_ID) !== Boolean(process.env.RAZORPAY_KEY_SECRET)) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured together");
  }
  if (
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET &&
    !process.env.RAZORPAY_WEBHOOK_SECRET
  ) {
    throw new Error("RAZORPAY_WEBHOOK_SECRET is required when Razorpay payments are configured");
  }
}

export const config = {
  nodeEnv,
  port: Number(process.env.PORT ?? 3001),
  databaseUrl,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  bankEncryptionKey,
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
  payoutsEnabled,
  autoApproveAfterSeconds: Number(process.env.AUTO_APPROVE_AFTER_SECONDS ?? 604800),
  appUrl,
  siteUrl,
  apiUrl,
  googleClientId,
  corsOrigins,
  smtpUrl: process.env.SMTP_URL ?? "",
  storageDriver: process.env.STORAGE_DRIVER ?? "local",
  uploadDir: process.env.UPLOAD_DIR ?? "./uploads",
  cookieSecure,
  cookieDomain,
  schedulerCron: process.env.SCHEDULER_CRON ?? "*/1 * * * *",
  useFakePayments:
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET ||
    process.env.FORCE_FAKE_PAYMENTS === "true",
};

export type AppConfig = typeof config;