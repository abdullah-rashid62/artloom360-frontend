import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // other config...
  // server: {
  //   allowedHosts: ["904b-182-180-118-106.ngrok-free.app"],
  // },
});
