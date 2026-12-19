
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getMongoClient, getMongoDb } from "./mongodb";

const baseURL =
    process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const auth = betterAuth({
    appName: "Assignment 10 Prep",
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: [baseURL],

    database: mongodbAdapter(getMongoDb(), {
        client: getMongoClient(),
        usePlural: true,
    }),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
        autoSignIn: true,
    },

    session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        cookieCache: {
            enabled: false,
        },
    },

    plugins: [nextCookies()],
});

export type BetterAuthSession = typeof auth.$Infer.Session;
