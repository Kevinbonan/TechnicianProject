import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware() {
    return;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        if (!token) {
          return false;
        }

        if (pathname.startsWith("/admin")) {
          return token.role === "ADMIN" && token.status === "ACTIVE";
        }

        if (pathname.startsWith("/pro")) {
          return token.role === "PROFESSIONAL" && token.status === "ACTIVE";
        }

        if (pathname.startsWith("/client")) {
          return token.role === "CLIENT" && token.status === "ACTIVE";
        }

        return true;
      },
    },
  },
);

export const config = {
  matcher: ["/client/:path*", "/pro/:path*", "/admin/:path*"],
};
