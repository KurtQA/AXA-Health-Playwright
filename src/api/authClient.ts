export async function getAccessToken(): Promise<string | null> {
  // OAuth feature is environment-controlled.
  if (process.env.OAUTH_USE !== "true") return null;

  // Reads Bearer token directly from environment variables.
  // Can be extended later to implement a client_credentials flow.
  return process.env.OAUTH_BEARER ?? null;
}