import { CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function PaymentSuccess() {
  return <div className="shop-shell grid place-items-center p-5">
    <section className="shop-panel store-enter w-full max-w-md space-y-5 text-center">
      <CircleCheck size={54} className="mx-auto text-emerald-700"/>
      <h1 className="font-serif text-4xl">Order placed</h1>
      <p className="text-sm text-stone-600">You can follow its progress in My orders.</p>
      <Link className="shop-action w-full" to="/shop/account?tab=orders">View my orders</Link>
      <Link className="block text-sm underline" to="/shop/listing">Continue shopping</Link>
    </section>
  </div>;
}
