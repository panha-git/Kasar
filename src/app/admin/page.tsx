import { notFound } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";

export default function AdminPage() {
  // Local prototype only. Never treat a browser profile as admin authorization.
  if (process.env.NODE_ENV !== "development") notFound();
  return <AdminDashboard />;
}
