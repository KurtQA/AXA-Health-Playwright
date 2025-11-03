import fs from "node:fs";
import path from "node:path";

function readJsonFile<T = unknown>(relPath: string): T {
  const full = path.resolve(relPath);
  if (!fs.existsSync(full)) {
    throw new Error('Test data file not found: ${full}');
  }
  return JSON.parse(fs.readFileSync(full, "utf-8")) as T;
}

/** Loads JSON using a path stored in an environment variable. */
export function loadJsonFromEnv<T = unknown>(envKey: string): T {
  const rel = process.env[envKey];
  if (!rel) throw new Error('Missing env key: ${envKey}');
  return readJsonFile<T>(rel);
}

/** Convenience accessors that match .env.staging variables. */
export const loadAuthData = <T = unknown>() =>
  loadJsonFromEnv<T>("TESTDATA_PATH_QUOTE");

/** Optional: shallow merge helper (feature overrides common). */
export function merge<T extends object, U extends object>(base: T, feature: U): T & U {
  return { ...base, ...feature };
}