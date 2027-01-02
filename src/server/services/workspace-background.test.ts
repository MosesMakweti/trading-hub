import { beforeEach, expect, it, vi } from "vitest";
import sharp from "sharp";
import { maxBackgroundBytes } from "@/lib/workspace-background";
import { prepareBackground, InvalidBackground } from "./background-image";
import { changeBackground, getBackground, personalImage, StalePreference } from "./workspace-background";

const send = vi.hoisted(() => vi.fn());
vi.mock("@/lib/r2", () => ({
  isR2Configured: () => true,
  getR2: () => ({ client: { send }, bucket: "test" }),
}));

const store = new Map<string, { body: Buffer; tag: string }>();
let failure = "";
const picture = () => sharp({ create: { width: 2200, height: 100, channels: 3, background: "white" } });
const missing = (name: string) => Object.assign(new Error(name), { name });

beforeEach(() => {
  vi.stubEnv("MEDIA_STORAGE_DRIVER", "r2");
  store.clear();
  failure = "";
  send.mockImplementation(command => {
    const { Key, Body, IfMatch, IfNoneMatch } = command.input;
    const obj = store.get(Key);
    if (command.constructor.name === "GetObjectCommand") {
      if (!obj) throw missing("NoSuchKey");
      return { ETag: obj.tag, Body: {
        transformToString: () => obj.body.toString(),
        transformToByteArray: () => obj.body,
      } };
    }
    if (command.constructor.name === "DeleteObjectCommand") {
      if (failure === "delete") throw Error("unavailable");
      store.delete(Key);
      return {};
    }
    if (failure === "upload" && Key.endsWith(".webp")) throw Error("upload failed");
    if ((IfMatch && IfMatch !== obj?.tag) || (IfNoneMatch && obj)) throw missing("PreconditionFailed");
    const tag = crypto.randomUUID();
    store.set(Key, { body: Buffer.from(Body), tag });
    if (failure === "ack" && Key.endsWith(".json")) throw Error("lost response");
    return { ETag: tag };
  });
});

async function change(action: string, revision = "initial") {
  const form = new FormData();
  form.set("action", action);
  form.set("revision", revision);
  form.set("userId", "other");
  if (action === "upload") form.set("image", new File([new Uint8Array(await picture().png().toBuffer())], "x.png", { type: "image/png" }));
  return changeBackground("owner", form);
}

it.each(["png","webp","jpeg"] as const)("decodes and shrinks %s", async format => {
  const data = await picture().toFormat(format).withMetadata().toBuffer();
  const out = await prepareBackground(new File([new Uint8Array(data)], "x", { type: "image/" + format }));
  const meta = await sharp(out).metadata();
  expect(meta).toMatchObject({ format: "webp", width: 2048 });
  expect(meta.exif).toBeUndefined();
});

it("rejects empty, disguised, corrupt, mislabeled and oversized files", async () => {
  for (const bytes of ["", "<svg/>", new Uint8Array([255,216,255]), new Uint8Array(await picture().png().toBuffer()), new Uint8Array(maxBackgroundBytes+1)]) {
    await expect(prepareBackground(new File([bytes], "x.jpg", { type: "image/jpeg" }))).rejects.toThrow(InvalidBackground);
  }
});

it("scopes private previews to owners and keeps only the latest personal generation", async () => {
  const first = await change("upload");
  const id = first.customUrl!.split("/").pop()!;
  expect(await personalImage("other", id)).toBeNull();
  expect(await personalImage("owner", id)).toBeTruthy();
  const oak = await change("oak", first.revision);
  expect(await getBackground("owner")).toEqual(oak);
  expect(oak.customUrl).toEqual(first.customUrl);
  const replaced = await change("upload", oak.revision);
  expect(await personalImage("owner", id)).toBeNull();
  expect(store.size).toBe(2);
  expect(await change("remove", replaced.revision)).toMatchObject({ selection: "walnut", customUrl: null });
  expect(store.size).toBe(1);
});

it("preserves existing image after failed replacement", async () => {
  const first = await change("upload");
  failure = "upload";
  await expect(change("upload", first.revision)).rejects.toThrow();
  expect(await getBackground("owner")).toEqual(first);
});
it("recovers a lost acknowledgement", async () => {
  failure = "ack";
  expect((await change("upload")).selection).toBe("custom");
});
it("prevents stale concurrent overwrites", async () => {
  const results = await Promise.allSettled([change("oak"), change("evening")]);
  expect(results.filter(r => r.status === "fulfilled")).toHaveLength(1);
  await expect(change("walnut")).rejects.toThrow(StalePreference);
});
it("reports failed cleanup and allows safe retry", async () => {
  const first = await change("upload");
  failure = "delete";
  const second = await change("upload", first.revision);
  expect(second.cleanupPending).toBe(true);
  failure = "";
  expect(await change("retry", second.revision)).toMatchObject({ cleanupPending: false, customUrl: second.customUrl });
  expect(store.size).toBe(2);
});

it("keeps colour isolated, protects stale writes and preserves the selected office", async () => {
  const { changeColour } = await import("./workspace-background");
  const { defaultColour, palette } = await import("@/lib/workspace-colour");
  const form = new FormData();
  form.set("action", "oak");
  form.set("revision", "initial");
  const old = await changeBackground("old", form);
  expect(old.colour).toBe(defaultColour);
  await changeColour("old", defaultColour, palette.Blue);
  await changeColour("new", defaultColour, "#ff11aa");
  expect(await getBackground("old")).toEqual({ ...old, colour: palette.Blue });
  expect((await getBackground("new")).colour).toBe("#FF11AA");
  await expect(changeColour("old", defaultColour, palette.Pink)).rejects.toThrow(StalePreference);
  await expect(changeColour("old", palette.Blue, "#fff;}")).rejects.toThrow();
  form.set("revision", old.revision);
  form.set("action", "evening");
  expect((await changeBackground("old", form)).colour).toBe(palette.Blue);
});
