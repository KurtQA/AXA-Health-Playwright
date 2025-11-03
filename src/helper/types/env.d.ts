declare global {
  namespace NodeJS {
    interface ProcessEnv {
      /** Environment name (e.g., staging, qa, local, prod) */
      ENV?: 'staging' | 'qa' | 'local' | 'prod';

      /** Base URLs for UI and API */
      UI_BASE_URL?: string;
      API_BASE_URL?: string;

      /** Browser engine and headless flag */
      BROWSER?: 'chromium' | 'firefox' | 'webkit';
      HEAD?: 'true' | 'false';

      /** Test data JSON file paths */
      TESTDATA_PATH_AUTH?: string;
      TESTDATA_PATH_JOIN?: string;
      TESTDATA_PATH_COMMON?: string;

      /** API client settings */
      API_TIMEOUT_MS?: string;
      API_RETRY_COUNT?: string;

      /** Optional OAuth variables (if enabled) */
      OAUTH_USE?: 'true' | 'false';
      OAUTH_BEARER?: string;
      OAUTH_TOKEN_URL?: string;
      OAUTH_CLIENT_ID?: string;
      OAUTH_CLIENT_SECRET?: string;
      OAUTH_AUDIENCE?: string;
    }
  }
}

export {};