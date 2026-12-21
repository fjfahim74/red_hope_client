
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { bearer, jwt } from "better-auth/plugins";
import { getMongoClient, getMongoDb } from "./mongodb";

const baseURL =
    process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const auth = betterAuth({
    appName: "RedHope",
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
            enabled: true,
            maxAge: 60 * 5,
        },
    },

    user: {
        additionalFields: {
            role: {
                type: "string",
                required: true,
                defaultValue: "donor",
                input: false,
            },
            status: {
                type: "string",
                required: true,
                defaultValue: "active",
                input: false,
            },
            bloodGroup: {
                type: "string",
                required: true,
                input: true,
            },
            district: {
                type: "string",
                required: true,
                input: true,
            },
            upazila: {
                type: "string",
                required: true,
                input: true,
            },
        },
    },

    plugins: [
        jwt({
            schema: {
                jwks: {
                    modelName: "jwks",
                },
            },
            jwt: {
                issuer: baseURL,
                audience: baseURL,
                expirationTime: "15m",
                definePayload: ({ user }) => ({
                    sub: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                }),
            },
        }),
        bearer(),
        nextCookies(),
    ],
});

export type BetterAuthSession = typeof auth.$Infer.Session;
