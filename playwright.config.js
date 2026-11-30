import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  expect: { timeout: 10000 },
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["json", { outputFile: "evidencias/playwright-resultados.json" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:4178",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium" },
      testIgnore: "**/development.spec.js",
    },
    {
      name: "firefox",
      use: { browserName: "firefox" },
      testIgnore: "**/development.spec.js",
    },
    {
      name: "webkit",
      use: { browserName: "webkit" },
      testIgnore: "**/development.spec.js",
    },
    {
      name: "desarrollo",
      testMatch: "**/development.spec.js",
      use: { browserName: "chromium", baseURL: "http://127.0.0.1:5176" },
    },
  ],
  webServer: [
    {
      command: "npm run dev -- --strictPort",
      url: "http://127.0.0.1:5176",
      reuseExistingServer: false,
    },
    {
      command: "npm run preview -- --port 4178 --strictPort",
      url: "http://127.0.0.1:4178",
      reuseExistingServer: false,
    },
    {
      command:
        "npm run preview -- --port 4179 --base /PFY2202_Exp3_S6_Cristian_Nahuas_Pruebas_Unitarias/ --strictPort",
      url: "http://127.0.0.1:4179/PFY2202_Exp3_S6_Cristian_Nahuas_Pruebas_Unitarias/",
      reuseExistingServer: false,
    },
  ],
});
