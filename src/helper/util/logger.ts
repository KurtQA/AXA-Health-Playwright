import fs from "node:fs";
import path from "node:path";

type Level = "debug" | "info" | "warn" | "error";

const logsDir = path.resolve("test-results/logs");   
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const logfile = path.join(
  logsDir,
 `${new Date().toISOString().slice(0, 10)}.log`
);

const levelOrder: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const currentLevel = (process.env.LOG_LEVEL?.toLowerCase() as Level) || "info";

function write(line: string) {
  console.log(line);
  try { fs.appendFileSync(logfile, line + "\n", { encoding: "utf-8" }); } catch {}
}

function fmt(level: Level, msg: unknown, meta?: unknown) {
  const ts = new Date().toISOString();
  const body = typeof msg === "string" ? msg : JSON.stringify(msg);
  const extra = meta === undefined ? "" : " " + JSON.stringify(meta);
  return `[${ts}] [${level.toUpperCase()}] ${body}${extra}`;
}

function log(level: Level, msg: unknown, meta?: unknown) {
  if (levelOrder[level] < levelOrder[currentLevel]) return;
  write(fmt(level, msg, meta));
}

export const logger = {
  debug: (m: unknown, meta?: unknown) => log("debug", m, meta),
  info:  (m: unknown, meta?: unknown) => log("info",  m, meta),
  warn:  (m: unknown, meta?: unknown) => log("warn",  m, meta),
  error: (m: unknown, meta?: unknown) => log("error", m, meta),
};