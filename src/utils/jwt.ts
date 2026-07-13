import type { AuthUser } from "../types/auth";

type JwtPayload = {
  sub?: string;
  email?: string;
  exp?: number;
  [key: string]: unknown;
};

const nameIdentifierClaim =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  return atob(padded);
}

export function parseJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1];

    if (!payload) {
      return null;
    }

    return JSON.parse(decodeBase64Url(payload)) as JwtPayload;
  } catch {
    return null;
  }
}

export function getUserFromToken(token: string): AuthUser | null {
  const payload = parseJwt(token);

  if (!payload) {
    return null;
  }

  const userId =
    typeof payload.sub === "string"
      ? payload.sub
      : typeof payload[nameIdentifierClaim] === "string"
        ? payload[nameIdentifierClaim]
        : undefined;

  return {
    userId,
    email: typeof payload.email === "string" ? payload.email : undefined,
    expiresAt: typeof payload.exp === "number" ? payload.exp * 1000 : undefined
  };
}

export function isTokenExpired(token: string) {
  const user = getUserFromToken(token);

  if (!user?.expiresAt) {
    return false;
  }

  return Date.now() >= user.expiresAt;
}
