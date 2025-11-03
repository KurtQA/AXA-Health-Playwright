/** Centralized ENV object consumed by tests */
export const ENV = {
  ENV: process.env.ENV ?? "local",

  // Match .env.staging
  UI_BASE_URL: process.env.UI_BASE_URL ?? "",
  API_BASE_URL: process.env.API_BASE_URL ?? "",

  // Browser settings
  BROWSER: (process.env.BROWSER ?? "chromium").toLowerCase(),
  HEAD: (process.env.HEAD ?? "false").toLowerCase() === "true",

  // Test data paths
  TESTDATA_PATH_AUTH: process.env.TESTDATA_PATH_AUTH ?? "src/helper/testdata/auth.json",
  TESTDATA_PATH_JOIN: process.env.TESTDATA_PATH_JOIN ?? "src/helper/testdata/join-our-network.json",
  TESTDATA_PATH_COMMON: process.env.TESTDATA_PATH_COMMON ?? "src/helper/testdata/common.json",

  // HTTP client settings
  API_TIMEOUT_MS: Number(process.env.API_TIMEOUT_MS ?? 6000),
  API_RETRY_COUNT: Number(process.env.API_RETRY_COUNT ?? 2),
} as const;