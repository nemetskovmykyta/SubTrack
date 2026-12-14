import type { Plugin } from "vite";
import path from "node:path";
import fs from "node:fs";

/** Папка з мок-даними Mockaroo (backend/mockaroo/mock-data). */
const DATA_DIR = path.resolve(import.meta.dirname, "./mockaroo/mock-data");

function readJson<T = unknown>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf-8")) as T;
}

/**
 * Мок-бекенд SubTrack: обробляє запити /api/* у dev-сервері Vite
 * і віддає дані з backend/mockaroo/mock-data.
 */
export function mockarooPlugin(): Plugin {
  return {
    name: "vite-plugin-mockaroo-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlStr = req.url || "";
        if (!urlStr.startsWith("/api/")) {
          return next();
        }

        const url = new URL(urlStr, "http://localhost:3000");
        const pathname = url.pathname;
        const method = (req.method || "GET").toUpperCase();

        res.setHeader("Content-Type", "application/json");
        res.setHeader("X-Powered-By", "Mockaroo-Mock-API");
        res.setHeader("Access-Control-Allow-Origin", "*");

        if (pathname === "/api/mockaroo/status") {
          res.statusCode = 200;
          res.end(
            JSON.stringify(
              {
                provider: "mockaroo",
                status: "connected",
                baseUrl: "https://my.api.mockaroo.com",
                schemas: ["subscriptions", "users", "settings"],
              },
              null,
              2
            )
          );
          return;
        }

        if (pathname === "/api/subscriptions" && method === "GET") {
          let data = readJson<{ name?: string; category?: string }[]>("subscriptions.json");
          const category = url.searchParams.get("category");
          const search = url.searchParams.get("search")?.toLowerCase();

          if (category && category !== "all") {
            data = data.filter((s) => s.category?.toLowerCase() === category.toLowerCase());
          }
          if (search) {
            data = data.filter(
              (s) =>
                s.name?.toLowerCase().includes(search) || s.category?.toLowerCase().includes(search)
            );
          }

          res.statusCode = 200;
          res.end(JSON.stringify(data, null, 2));
          return;
        }

        if (pathname === "/api/settings" && method === "GET") {
          res.statusCode = 200;
          res.end(JSON.stringify(readJson("settings.json"), null, 2));
          return;
        }

        if (pathname === "/api/auth/me" && method === "GET") {
          const users = readJson<unknown[]>("users.json");
          res.statusCode = 200;
          res.end(JSON.stringify(users[0], null, 2));
          return;
        }

        next();
      });
    },
  };
}
