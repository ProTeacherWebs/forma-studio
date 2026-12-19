export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-cms-token",
};

export function isAuthorizedImport(request: Request): boolean {
  const configuredToken = process.env.CMS_IMPORT_TOKEN?.trim();
  if (!configuredToken) return true;

  const headerToken = request.headers.get("x-cms-token")?.trim();
  if (headerToken && headerToken === configuredToken) return true;

  const authHeader = request.headers.get("authorization")?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer === configuredToken) return true;
  }

  return false;
}
