import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Rutas relativas: la página funciona en la raíz de un dominio y también en
  // una subcarpeta, como usuario.github.io/mui-issues/
  base: "./",
  plugins: [react()],
});
