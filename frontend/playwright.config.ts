import { defineConfig, devices } from '@playwright/test'

const backendPort = Number(process.env.E2E_BACKEND_PORT ?? 18080)
const frontendPort = Number(process.env.E2E_FRONTEND_PORT ?? 5173)
const backendUrl = `http://127.0.0.1:${backendPort}`
const frontendUrl = `http://127.0.0.1:${frontendPort}`

const baseEnv = Object.fromEntries(
  Object.entries(process.env).filter((entry): entry is [string, string] => entry[1] !== undefined),
)

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: frontendUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'cmd /c mvnw.cmd -q spring-boot:run',
      cwd: '../backend',
      url: `${backendUrl}/actuator/health`,
      env: {
        ...baseEnv,
        SERVER_PORT: String(backendPort),
        DB_URL: process.env.DB_URL ?? 'jdbc:postgresql://localhost:5439/passhub_radar',
        DB_USERNAME: process.env.DB_USERNAME ?? 'passhub',
        DB_PASSWORD: process.env.DB_PASSWORD ?? 'passhub',
      },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: `pnpm dev --host 127.0.0.1 --port ${frontendPort}`,
      cwd: '.',
      url: frontendUrl,
      env: { ...baseEnv, VITE_API_PROXY_TARGET: backendUrl },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
  ],
})
