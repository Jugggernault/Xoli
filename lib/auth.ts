import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import * as prismaModule from "@prisma/client";
import { organization } from "better-auth/plugins";

const PrismaClient = (prismaModule as unknown as { PrismaClient?: typeof prismaModule.default }).PrismaClient || prismaModule.default;
const prisma = new PrismaClient();

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
    },
    plugins: [
        organization()
    ],
    emailAndPassword: {
        enabled: true
    }
});
