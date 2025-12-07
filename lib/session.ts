import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

const SESSION_COOKIE_NAME = "tongdev_session";
const SESSION_DURATION_SHORT = 24 * 60 * 60 * 1000; // 24 hours (default)
const SESSION_DURATION_LONG = 30 * 24 * 60 * 60 * 1000; // 30 days (remember me)

export interface SessionData {
  userId: string;
  username: string;
  email: string;
  name: string;
}

// Simple in-memory session store (untuk production gunakan Redis/Database)
const sessions = new Map<string, { data: SessionData; expiresAt: number }>();

export async function createSession(data: SessionData, rememberMe: boolean = false): Promise<string> {
  const sessionId = uuidv4();
  const duration = rememberMe ? SESSION_DURATION_LONG : SESSION_DURATION_SHORT;
  const expiresAt = Date.now() + duration;

  sessions.set(sessionId, { data, expiresAt });

  const cookieStore = await cookies();
  const expiresDate = new Date(expiresAt);

  cookieStore.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: false, // Set to false for HTTP connection (change to true when using HTTPS/reverse proxy)
    sameSite: "lax",
    maxAge: duration / 1000, // Convert to seconds
    expires: expiresDate, // Explicit expiration date
    path: "/",
  });

  return sessionId;
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) {
    return null;
  }

  const session = sessions.get(sessionId);

  if (!session) {
    return null;
  }

  // Check if session expired
  if (Date.now() > session.expiresAt) {
    sessions.delete(sessionId);
    return null;
  }

  return session.data;
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    sessions.delete(sessionId);
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAuth(): Promise<SessionData> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session;
}

// Cleanup expired sessions periodically
setInterval(
  () => {
    const now = Date.now();
    for (const [sessionId, session] of sessions.entries()) {
      if (now > session.expiresAt) {
        sessions.delete(sessionId);
      }
    }
  },
  60 * 60 * 1000
); // Every hour
