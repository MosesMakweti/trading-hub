"use server";

import { requireUser } from "@/server/guards";
import { changeBackground, StalePreference } from "@/server/services/workspace-background";
import { InvalidBackground } from "@/server/services/background-image";

export async function saveBackground(form: FormData) {
  const { id } = await requireUser();
  try {
    return { preference: await changeBackground(id, form) };
  } catch (error) {
    if (error instanceof InvalidBackground) return { error: error.message };
    if (error instanceof StalePreference) return { error: "Your background changed elsewhere. Refresh before saving." };
    console.error("Workspace background change could not be confirmed");
    return { error: "Could not confirm the change. Refresh to check your saved background." };
  }
}
