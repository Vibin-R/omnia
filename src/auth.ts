import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isAllowed } from "@/lib/allowed";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login", error: "/login" },
  trustHost: true,
  callbacks: {
    // Runs with `account` only at sign-in. Keep the Drive token if that permission was granted.
    async jwt({ token, account }) {
      if (account?.refresh_token && account.scope?.includes("/auth/drive.file") && token.email) {
        const { saveRefreshToken } = await import("@/lib/drive-account");
        await saveRefreshToken(token.email.toLowerCase(), account.refresh_token);
      }
      return token;
    },
    // This is a personal app: only verified Google accounts on the allow list get in.
    signIn({ profile }) {
      return Boolean(profile?.email_verified) && isAllowed(profile?.email);
    },
  },
});
