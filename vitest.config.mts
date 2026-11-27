import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Same "@/..." import shortcut that tsconfig.json gives Next.js.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    // The maths is plain TypeScript, so no browser environment is needed.
    environment: "node",
    include: ["lib/**/*.test.ts"],
  },
});
