import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { collection } from "./db";
import { verifyPassword } from "./password";
import type { User } from "../types";

export const ADMIN_COOKIE = "tgr_admin";
export const USER_COOKIE = "tgr_user";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

const ADMIN_ROLES: User["role"][] = ["super_admin", "admin", "moderator"];

function secret(): string {
  if (process.env.TANGOUIRA_SECRET) return process.env.TANGOUIRA_SECRET;
  const dir = path.join(process.cwd(), "data");
  const file = path.join(dir, ".secret");
  if (!existsSync(file)) {
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(file, randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  return readFileSync(file, "utf8").trim();
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createToken(userId: string): string {
  const body = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(body, "base64url").toString());
    return typeof uid === "string" && exp > Date.now() ? uid : null;
  } catch { return null; }
}

export type PublicUser = Omit<User, "passwordHash">;
export const publicUser = (u: User): PublicUser => { const { passwordHash: _p, ...rest } = u; void _p; return rest; };

const users = () => collection<User>("users");

export function authenticate(email: string, password: string): User | null {
  const u = users().findBy("email", email.toLowerCase().trim());
  if (!u || u.status === "suspendu" || !verifyPassword(password, u.passwordHash)) return null;
  users().update(u.id, { lastLoginAt: new Date().toISOString() });
  return u;
}

export const isAdminRole = (role: User["role"]) => ADMIN_ROLES.includes(role);

export async function setSession(kind: "admin" | "user", userId: string) {
  const jar = await cookies();
  jar.set(kind === "admin" ? ADMIN_COOKIE : USER_COOKIE, createToken(userId), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE, secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSession(kind: "admin" | "user") {
  const jar = await cookies();
  jar.delete(kind === "admin" ? ADMIN_COOKIE : USER_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const uid = readToken(jar.get(USER_COOKIE)?.value);
  return uid ? users().get(uid) : null;
}

export async function currentAdmin(): Promise<User | null> {
  const jar = await cookies();
  const uid = readToken(jar.get(ADMIN_COOKIE)?.value);
  if (!uid) return null;
  const u = users().get(uid);
  return u && isAdminRole(u.role) && u.status === "actif" ? u : null;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function requireAdmin(): Promise<User> {
  const a = await currentAdmin();
  if (!a) throw new HttpError(401, "Session administrateur requise");
  return a;
}
