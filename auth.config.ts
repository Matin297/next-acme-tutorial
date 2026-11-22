import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { fetchUser } from "@/app/(auth)/data";
import { credentialsSchema } from "@/app/(auth)/types";
import { matchPathnameVsPatterns } from "@/lib/utils";
import { isAdmin } from "./lib/session";

const AUTH_ROUTES = [
  /^\/login(\/|$)/,
  /^\/signup(\/|$)/,
  /^\/forgot-password(\/|$)/,
];
const PROTECTED_ROUTES = [/^\/dashboard(\/|$)/];
const ADMIN_ROUTES = [
  /^\/dashboard\/invoices\/create(\/|$)/,
  /^\/dashboard\/invoices\/[^/]+\/edit(\/|$)/,
];

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const { success, data } = credentialsSchema.safeParse(credentials);

        if (!success) {
          return null;
        }

        const user = await fetchUser(data.email, data.password);
        return user;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      // 💻 With this strategy, if you want to update the role,
      // the user needs to be forced to sign in again.
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.id,
          role: token.role,
        },
      };
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtectedRoute = matchPathnameVsPatterns(
        nextUrl.pathname,
        PROTECTED_ROUTES,
      );

      if (isProtectedRoute) {
        if (!isLoggedIn) return false;

        const hasAdminRole = isAdmin(auth?.user?.role);
        const isAdminRoute = matchPathnameVsPatterns(
          nextUrl.pathname,
          ADMIN_ROUTES,
        );

        if (isAdminRoute && !hasAdminRole) {
          return Response.redirect(new URL("/dashboard/forbidden", nextUrl));
        }
      }

      const isAuthRoute = matchPathnameVsPatterns(
        nextUrl.pathname,
        AUTH_ROUTES,
      );

      if (isAuthRoute && isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
