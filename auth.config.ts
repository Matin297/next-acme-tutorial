import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { fetchUser } from "@/app/(auth)/data";
import { credentialsSchema } from "@/app/(auth)/types";

const PROTECTED_ROUTES = ["/dashboard"];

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
      const isProtected = PROTECTED_ROUTES.find((route) =>
        nextUrl.pathname.startsWith(route),
      );
      if (isProtected) {
        if (isLoggedIn) return true;
        return false;
      } else if (isLoggedIn) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
