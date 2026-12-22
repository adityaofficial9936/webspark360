import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(email: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(email);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(email, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;
        if (!checkRateLimit(email)) {
          throw new Error("Too many login attempts. Please try again later.");
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.isActive || (user.role==="CLIENT" && !user.verifiedAt)) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        loginAttempts.delete(email);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role:user.role, accessVersion:user.accessVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id; token.accessVersion = user.accessVersion;
        token.role = user.role;
      } else {
        if (typeof token.id !== "string") return null;
        const current = await prisma.user.findUnique({
          where: { id: token.id },
          select: { isActive:true, role:true, verifiedAt:true,accessVersion:true },
        });
        if (!current?.isActive || current.accessVersion !== token.accessVersion || current.role!==token.role || (current.role==="CLIENT" && !current.verifiedAt)) return null;
        token.role = current.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
});

export function roleHome(role: Role): string {
  if (role === Role.CLIENT) return "/portal";
  if (role === Role.SALES) return "/sales";
  return "/admin";
}

export async function requireRole(allowedRoles: Role[]) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(session.user.role)) {
    redirect(roleHome(session.user.role));
  }
  return session;
}
