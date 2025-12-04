import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Load env file based on mode (development/production)
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: env.VITE_APP_PUBLIC_URL || "/ui-builder",
    plugins: [react()],
  };
});
