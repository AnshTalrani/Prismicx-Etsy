import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    watch: {
      ignored: [
        path.resolve(__dirname, "./external_repos"),
        path.resolve(__dirname, "./My_notes"),
        path.resolve(__dirname, "./Exchanged_docs"),
        path.resolve(__dirname, "./docs"),
        path.resolve(__dirname, "./flyn"),
        path.resolve(__dirname, "./flyn-platform"),
      ],
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
