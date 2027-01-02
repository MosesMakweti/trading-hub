import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { defaultColour, hexColour } from "@/lib/workspace-colour";
import { cache } from "react";
import { z } from "zod";
import { getR2, isR2Configured } from "@/lib/r2";
import { deleteMediaFile, readMediaFile, saveMediaFile } from "@/lib/media-storage";
import type { BackgroundPreference } from "@/lib/workspace-background";
import { prepareBackground } from "./background-image";

// Only generation IDs go in the private preference file. Never accept a user
// or a storage key from the browser, including during cleanup.
const manifest = z.object({
  colour: z.string().regex(/^#[0-9A-F]{6}$/).optional(),
  selection: z.enum(["walnut", "oak", "evening", "custom"]),
  image: z.string().uuid().nullable(),
  retired: z.string().uuid().nullable(),
  revision: z.string().uuid(),
}).refine(v => (v.selection !== "custom" || v.image) && (!v.image || v.image !== v.retired));
type State = z.infer<typeof manifest>;
const initial: State = { selection: "walnut", image: null, retired: null, revision: "initial" };
const key = (uid: string) => `${uid}/workspace-background.json`;
const imageKey = (uid: string, id: string) => `${uid}/${id}.webp`;

function view(state: State, available = true): BackgroundPreference {
  return {
    colour: state.colour ?? defaultColour,
    selection: state.selection,
    customUrl: state.image ? "/api/workspace-background/" + state.image : null,
    revision: state.revision,
    available,
    cleanupPending: Boolean(state.retired),
  };
}

async function read(uid: string) {
  const { client, bucket } = getR2();
  try {
    const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key(uid) }), { abortSignal: AbortSignal.timeout(3500) });
    if (!result.ETag || !result.Body) throw Error("Incomplete background preference");
    return { state: manifest.parse(JSON.parse(await result.Body.transformToString())), tag: result.ETag };
  } catch (error) {
    if (error instanceof Error && error.name === "NoSuchKey") return { state: initial, tag: null };
    throw error;
  }
}

export const getBackground = cache(async (uid: string) => {
  if (!isR2Configured()) return view(initial, false);
  try {
    return view((await read(uid)).state);
  } catch {
    console.error("Workspace background unavailable");
    return view(initial, false);
  }
});

export async function personalImage(uid: string, generation: string) {
  if (!z.string().uuid().safeParse(generation).success) return null;
  const { state } = await read(uid);
  if (state.image !== generation) return null;
  return readMediaFile(imageKey(uid, generation));
}

export class StalePreference extends Error {}

async function publish(uid: string, state: State, tag: string | null) {
  const { client, bucket } = getR2();
  const result = await client.send(new PutObjectCommand({
    Bucket: bucket, Key: key(uid), ContentType: "application/json",
    Body: JSON.stringify(state), CacheControl: "private, no-store",
    ...(tag ? { IfMatch: tag } : { IfNoneMatch: "*" }),
  }));
  return result.ETag;
}

// A failed delete stays in the manifest. Always retry that immutable key
// before replacing the pending reference. A concurrent writer wins via ETag.
async function cleanup(uid: string, state: State, tag?: string) {
  if (!state.retired || !tag) return state;
  try {
    await deleteMediaFile(imageKey(uid, state.retired));
    const clean = { ...state, retired: null };
    await publish(uid, clean, tag);
    return clean;
  } catch {
    console.error("Background cleanup pending", state.revision);
    return state;
  }
}

const intent = z.enum(["walnut", "oak", "evening", "custom", "upload", "remove", "retry"]);

export async function changeBackground(uid: string, form: FormData): Promise<BackgroundPreference> {
  const action = intent.parse(form.get("action"));
  let { state, tag } = await read(uid);
  if (state.revision !== form.get("revision")) throw new StalePreference();
  if (state.retired) {
    await cleanup(uid, state, tag ?? undefined);
    const fresh = await read(uid);
    if (fresh.state.retired || action === "retry") return view(fresh.state);
    if (fresh.state.revision !== state.revision) throw new StalePreference();
    state = fresh.state;
    tag = fresh.tag;
  }
  if (action === "retry") return view(state);
  const next: State = { ...state, revision: randomUUID() };
  let uploaded: string | undefined;
  if (action === "upload") {
    const file = form.get("image");
    if (!(file instanceof File)) throw Error("Missing file");
    const bytes = await prepareBackground(file);
    uploaded = await saveMediaFile(uid, bytes, "image/webp");
    next.image = uploaded.slice(uid.length + 1, -5);
    next.retired = state.image;
    next.selection = "custom";
  } else if (action === "remove") {
    next.retired = state.image;
    next.image = null;
    if (state.selection === "custom") next.selection = "walnut";
  } else {
    next.selection = action;
  }
  manifest.parse(next);
  let etag: string | undefined;
  try {
    etag = await publish(uid, next, tag);
  } catch (err) {
    // A lost acknowledgement could mean the switch committed. Never delete
    // the upload until an authoritative read rules out an active reference.
    const current = await read(uid);
    if (current.state.revision === next.revision) return view(current.state);
    if (uploaded && current.state.image !== next.image && current.state.retired !== next.image &&
        (current.tag !== tag || (err instanceof Error && err.name === "PreconditionFailed"))) {
      await deleteMediaFile(uploaded);
    }
    if (current.tag !== tag) throw new StalePreference();
    throw err;
  }
  return view(await cleanup(uid, next, etag));
}

// ETag guards the whole object. Keep the image revision stable for the
// background picker. Background mutations always spread the latest state.
export async function changeColour(uid: string, previous: string, input: string) {
  const colour = hexColour(input);
  if (!colour) throw new Error("Invalid colour");
  const { state, tag } = await read(uid);
  if (state.colour === colour) return;
  if ((state.colour ?? defaultColour) !== previous) throw new StalePreference();
  const revision = state.revision === "initial" ? randomUUID() : state.revision;
  await publish(uid, { ...state, revision, colour }, tag);
}
