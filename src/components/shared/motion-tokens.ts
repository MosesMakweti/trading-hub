// Motion uses seconds. CSS-only native controls use the matching millisecond tokens.
export const timing = {
  press: 0.12,
  control: 0.16,
  item: 0.2,
  enter: 0.25,
  stagger: 0.05,
  ticker: 0.65,
} as const;

export const movement = {
  enter: { duration: timing.enter, ease: "easeOut" },
  press: { duration: timing.press, ease: "easeOut" },
  layout: { type: "spring", stiffness: 420, damping: 38, mass: 0.8 },
  disclosure: { duration: timing.control, ease: "easeOut" },
} as const;
