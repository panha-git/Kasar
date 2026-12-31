import { OrdersView } from "@/components/OrdersView";

export const metadata = {
  title: "Order history | KASAR",
  description: "View local order previews or check order history integration status.",
};

export default function OrdersPage() {
  return (
    <main className="wrap category-page-wrap">
      <OrdersView />
    </main>
  );
}
