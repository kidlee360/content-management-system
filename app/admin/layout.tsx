import AdminGuard from "../components/AdminGuard";
import AdminHeader from "../components/AdminHeader";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <AdminHeader />
      <main>{children}</main>
    </AdminGuard>
  );
}
