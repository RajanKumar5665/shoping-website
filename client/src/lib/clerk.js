const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
export const clerkKey = import.meta.env.PROD && !key?.startsWith("pk_live_") ? undefined : key;
