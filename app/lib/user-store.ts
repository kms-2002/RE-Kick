import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Redis } from "@upstash/redis";

const scrypt = promisify(scryptCallback);

let redisClient: Redis | null = null;
function redis() {
  if (!redisClient) {
    const url = process.env.KV_REST_API_URL;
    const token = process.env.KV_REST_API_TOKEN;
    if (!url || !token) throw new Error("Redis 연결 정보(KV_REST_API_URL/TOKEN)가 설정되지 않았어요.");
    redisClient = new Redis({ url, token });
  }
  return redisClient;
}

const userKey = (id: string) => `rekick:user:${id.trim().toLowerCase()}`;

export type StoredUser = {
  id: string;
  name: string;
  passwordHash: string;
  licenseNumber: string;
  licenseType: string;
  licenseExpiry: string;
  facePhoto: string | null;
  createdAt: string;
};

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function createUser(user: Omit<StoredUser, "passwordHash" | "createdAt"> & { password: string }) {
  if (await findUser(user.id)) throw new Error("이미 사용 중인 이메일이에요.");
  const stored: StoredUser = { ...user, passwordHash: await hashPassword(user.password), createdAt: new Date().toISOString() };
  await redis().set(userKey(user.id), stored);
  return stored;
}

export async function verifyPassword(id: string, password: string) {
  const user = await findUser(id);
  if (!user) return null;
  const [salt, saved] = user.passwordHash.split(":");
  const candidate = Buffer.from((await scrypt(password, salt, 64)) as Buffer);
  const stored = Buffer.from(saved, "hex");
  return candidate.length === stored.length && timingSafeEqual(candidate, stored) ? user : null;
}

export async function findUser(id: string) {
  return (await redis().get<StoredUser>(userKey(id))) ?? null;
}

export async function updateUserName(id: string, name: string) {
  const user = await findUser(id);
  if (!user) throw new Error("사용자를 찾을 수 없어요.");
  const updated = { ...user, name };
  await redis().set(userKey(id), updated);
  return updated;
}
