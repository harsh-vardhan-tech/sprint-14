import jwt from "jsonwebtoken";

export interface AuthPayload {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "MEMBER";
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (typeof decoded === "string" || !decoded || !("userId" in decoded)) {
      return null;
    }
    return decoded as AuthPayload;
  } catch {
    return null;
  }
}

export function getAuthUser(request: Request): AuthPayload | null {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }
  return verifyToken(token);
}
