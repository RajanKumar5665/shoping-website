import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const envFile = name => fileURLToPath(new URL("../" + name, import.meta.url));
const deployed = process.env.NODE_ENV === "production" || process.env.RENDER;
// Shell and hosting variables take precedence. Local overrides stay out of Git.
dotenv.config({
  path: deployed ? [envFile(".env")] : [envFile(".env.admin"), envFile(".env.local"), envFile(".env")],
  quiet: true,
});
