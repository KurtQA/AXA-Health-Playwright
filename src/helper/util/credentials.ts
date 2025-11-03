import fs from "fs";
import path from "path";

export type UserType = "admin" | "client";
export type Creds = { email: string; password: string };

export function getCredentials(userType: UserType): Creds {
  const file = '${userType}.credentials.json';
  const fullPath = path.resolve(process.cwd(), "src", "helper", "credentials", file);

  if (!fs.existsSync(fullPath)) {
    throw new Error('Missing credentials file: ${file}');
  }

  const data = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
  if (!data.email || !data.password) {
    throw new Error('${file} must include "email" and "password"');
  }
  return { email: data.email, password: data.password };
}