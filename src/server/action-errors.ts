import { Prisma } from "@prisma/client";

/** True for any error raised by the Prisma client or its driver. */
export function isPrismaError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientUnknownRequestError ||
    error instanceof Prisma.PrismaClientValidationError ||
    error instanceof Prisma.PrismaClientRustPanicError ||
    error instanceof Prisma.PrismaClientInitializationError
  );
}

/**
 * The message a server action may return to the browser for a thrown error.
 *
 * Service-authored errors ("Trade not found.", "This day is archived…") are
 * written for the trader and pass through. Database/driver errors, workspace
 * scope violations and non-Error throws can carry SQL, constraint names or
 * internal state: they are logged server-side under `tag` and the trader sees
 * `fallback` instead.
 */
export function safeActionMessage(error: unknown, fallback: string, tag = "action"): string {
  if (
    isPrismaError(error) ||
    !(error instanceof Error) ||
    error.name === "WorkspaceScopeViolationError" ||
    // Raw driver errors (pg) surface without a Prisma wrapper in adapter mode.
    (typeof (error as { code?: unknown }).code === "string" && "severity" in error)
  ) {
    console.error(`[${tag}]`, error);
    return fallback;
  }
  return error.message || fallback;
}
