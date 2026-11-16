import react from "@vitejs/plugin-react-swc";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import mkcert from "vite-plugin-mkcert";
import pkg from "./package.json" with { type: "json" };

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Set DEV_HTTPS=false (e.g. in .env.local) to run the dev server and API proxy over plain http
  const https = loadEnv(mode, import.meta.dirname, "").DEV_HTTPS !== "false";
  const scheme = https ? "https" : "http";
  const apiUrl = `${scheme}://localhost:5251`;

  return {
    plugins: [react(), ...(https ? [mkcert()] : [])],
    define: {
      "import.meta.env.APP_VERSION": JSON.stringify(pkg.version),
    },
    publicDir: "webapp/public",
    build: {
      outDir: "wwwroot",
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: "chartjs", test: /node_modules[\\/](chart\.js|chartjs-plugin-annotation|@kurkle)[\\/]/ },
            ],
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      headers: {
        "Content-Security-Policy": `default-src 'self' 'unsafe-inline'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; font-src 'self'; connect-src https://raw.githubusercontent.com ${https ? "wss" : "ws"}://localhost:3000 ${scheme}://localhost:3000`,
      },
      proxy: {
        "/uploads": {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
        "/api": {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
        "/webhook": {
          target: apiUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    resolve: {
      conditions: ["development", "browser"],
      alias: [
        {
          find: "@components",
          replacement: path.resolve(import.meta.dirname, "./webapp/components"),
        },
        {
          find: "@fns",
          replacement: path.resolve(import.meta.dirname, "./webapp/fns"),
        },
        {
          find: "@hooks",
          replacement: path.resolve(import.meta.dirname, "./webapp/hooks"),
        },
        {
          find: "@features",
          replacement: path.resolve(import.meta.dirname, "./webapp/features"),
        },
      ],
    },
  };
});
