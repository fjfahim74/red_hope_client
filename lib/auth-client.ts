
import { createAuthClient } from "better-auth/react";
import {
    inferAdditionalFields,
    jwtClient,
} from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
    baseURL:
        process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
        "http://localhost:3000",

    sessionOptions: {
        refetchOnWindowFocus: false,
    },

    plugins: [
        inferAdditionalFields<typeof auth>(),
        jwtClient(),
    ],
});

export async function getAuthJwtToken(): Promise<string | null> {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
        return null;
    }

    return data.token;
}
