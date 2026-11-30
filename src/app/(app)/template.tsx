// Route transition: every page in the app shell fades up on navigation.
// A template (not a layout) re-mounts per route, so the entrance replays on
// each navigation. CSS-only (`.page-enter`), disabled for reduced motion.
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
