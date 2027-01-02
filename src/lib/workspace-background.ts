export const offices = [
  { id: "walnut", name: "Walnut Study" },
  { id: "oak", name: "Oak Workspace" },
  { id: "evening", name: "Evening Office" },
] as const;

export type Office = (typeof offices)[number]["id"];
export type Background = Office | "custom";
export const maxBackgroundBytes = 4 * 1024 * 1024;
export const backgroundFormats = ["image/jpeg", "image/png", "image/webp"];

export function builtIn(id: string) {
  return offices.find((office) => office.id === id) ?? offices[0];
}

export function officeImage(id: Office, width: 480 | 960 | 1600) {
  return `/art/office-${id}-${width}.webp`;
}

export type BackgroundPreference = {
  colour: string;
  selection: Background;
  customUrl: string | null;
  revision: string;
  available: boolean;
  cleanupPending: boolean;
};
