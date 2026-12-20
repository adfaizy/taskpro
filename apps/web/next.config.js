const path = require("path");
const { loadEnvConfig } = require("@next/env");

// The README keeps a single .env at the repository root, shared by web and mobile.
// Load it here as well as any apps/web/.env file.
loadEnvConfig(path.resolve(__dirname, "../.."));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Firebase web config is public by design. Expose the FIREBASE_* values to the
  // browser bundle (Next.js otherwise only exposes NEXT_PUBLIC_* variables).
  env: {
    FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || "",
    FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN || "",
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || "",
    FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
    FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || "",
    FIREBASE_MEASUREMENT_ID: process.env.FIREBASE_MEASUREMENT_ID || "",
    FIREBASE_DATABASE_URL: process.env.FIREBASE_DATABASE_URL || "",
  },
};

module.exports = nextConfig;
