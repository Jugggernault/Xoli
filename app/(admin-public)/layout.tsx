// Public admin routes (login, unauthorized) — no auth guard
export default function AdminPublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
