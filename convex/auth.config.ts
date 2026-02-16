
import Google from "@auth/core/providers/google";

export default {
    providers: [
        Google,
        // Password provider is handled within betterAuth config directly usually, 
        // but if using standard Auth configuration pattern, it might be here.
        // However, Better Auth handles email/password differently from Auth.js providers.
        // I will just export the config object here for clarity as requested.
    ],
};
