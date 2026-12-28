import type { Metadata } from "next";
import Cart from "@/components/shop/Cart";
export const metadata: Metadata = { title: "Your bag", robots: { index: false } };
export default function CartPage() {
  return (
    <div className="s-in s-page">
      <h1>Your Shopping Bag</h1>
      <Cart />
    </div>
  );
}
