import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth config: callbacks + pages only, no providers.
 * Providers (which need Prisma + bcrypt, both Node-only) are added in auth.ts.
 * proxy.ts imports only this file, so the edge bundle stays clean.
 */
export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "CUSTOMER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
};
