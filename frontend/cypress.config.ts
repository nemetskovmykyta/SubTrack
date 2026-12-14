import { defineConfig } from "cypress";
import react from "@vitejs/plugin-react";
import istanbul from "vite-plugin-istanbul";
import codeCoverageTask from "@cypress/code-coverage/task";
import path from "node:path";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "cypress/e2e/**/*.cy.{js,jsx,ts,tsx}",
    supportFile: "cypress/support/e2e.ts",
    video: false,
    screenshotOnRunFailure: false,
  },
  component: {
    devServer: {
      framework: "react",
      bundler: "vite",
      viteConfig: {
        plugins: [
          istanbul({
            cwd: import.meta.dirname,
            include: "src/*",
            exclude: ["node_modules", "cypress", "src/**/*.test.{ts,tsx}"],
            extension: [".ts", ".tsx"],
            requireEnv: false,
            forceBuildInstrument: true,
          }),
          react(),
        ],
        oxc: { jsx: { development: false } },
        resolve: {
          alias: { "@": path.resolve(import.meta.dirname, "./src") },
        },
      },
    },
    specPattern: "cypress/component/**/*.cy.{js,jsx,ts,tsx}",
    supportFile: "cypress/support/component.ts",
    indexHtmlFile: "cypress/support/component-index.html",
    video: false,
    screenshotOnRunFailure: false,
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config);
      return config;
    },
  },
});
