import { ModuleLoading } from "@/components/brand/loaders";

// Default loading state for every app route without its own loading.tsx.
export default function AppLoading() {
  return <ModuleLoading />;
}
