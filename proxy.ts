import { clerkMiddleware } from "@clerk/nextjs/server";

const PUBLIC_PATHS = ["/", "/sign-in", "/sign-up"];

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = new URL(request.url);

  // Public routes: sign-in / sign-up and Clerk's internal task routes that the
  // <SignIn /> and <SignUp /> components mount themselves.
  if (
    PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  ) {
    return;
  }

  await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
