import { cache } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/server/auth";

// React memoizes only within one server render. Actions still resolve a fresh session.
const renderSession = cache(async () => auth());

export async function requireUser() {
  const session = await renderSession();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session.user;
}
