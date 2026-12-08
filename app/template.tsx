// Dec 8 2026: page to page transitions are off. The template now passes each page straight through.
export default function Template({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
