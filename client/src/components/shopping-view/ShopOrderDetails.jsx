import { Check, CircleX, MapPin, Package, RefreshCw } from "lucide-react";
import { DialogContent, DialogTitle } from "../ui/dialog";
import { money, orderDate, stages, statusLabel } from "@/lib/orders";

export default function ShopOrderDetails({ order, refresh, busy, children }) {
  const { addressInfo: address, orderStatus, cartItems = [] } = order;
  const index = stages.findIndex(([key]) => key === orderStatus);
  return (
    <DialogContent aria-describedby={undefined} className="w-[94vw] max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-2xl sm:rounded-2xl p-5 sm:p-7">
      <div>
        <DialogTitle className="font-serif text-3xl font-normal text-[#421423]">Order details</DialogTitle>
        <p className="mt-1 break-all text-xs text-stone-500">#{order._id} · {orderDate(order.orderDate)}</p>
      </div>
      <section className="store-enter rounded-2xl bg-gradient-to-br from-[#f5e2dd] to-[#fcf6f3] p-5">
        <div className="flex justify-between items-center text-[#52172a]">
          <strong role="status" className="flex gap-2 items-center">
            {index < 0 ? <CircleX size={18}/> : <Package size={18}/>}
            {statusLabel(orderStatus)}
          </strong>
          <button disabled={busy} className="inline-flex items-center gap-1 text-xs" onClick={refresh}>
            <RefreshCw size={13} className={busy ? "animate-spin" : ""}/> Refresh
          </button>
        </div>
        {index >= 0 && <ol className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-0">
          {stages.map(([id,label],i) => (
            <li key={id} aria-current={index === i ? "step" : undefined}
              className={"group relative flex flex-1 gap-2 items-center sm:flex-col text-xs " + (i <= index ? "font-medium text-[#52172a]" : "text-stone-500")}>
              {i > 0 && <span className={"hidden sm:block absolute top-3 right-1/2 w-full h-0.5 " + (i <= index ? "bg-[#52172a]" : "bg-stone-200")} />}
              <span className={"relative grid h-6 w-6 group-aria-[current=step]:ring-4 group-aria-[current=step]:ring-[#e6bdbb] place-items-center rounded-full " + (i <= index ? "bg-[#52172a] text-white" : "bg-white border")}>
                {i <= index ? <Check size={14}/> : i+1}
              </span>{label}
            </li>
          ))}
        </ol>}
      </section>
      {children}
      <h3 className="shop-kicker mt-2">Order items</h3>
      <ul className="divide-y">
        {cartItems.map((item,i) => (
          <li key={item.productId || i} className="flex items-center gap-3 py-3 text-sm">
            {item.image && <img className="size-16 rounded-xl bg-stone-50 object-contain" src={item.image} alt=""/>}
            <div className="min-w-0 flex-1 break-words">{item.title}
              <p className="text-xs text-stone-500">{item.quantity} × {money(item.price)}</p>
            </div>
            <span>{money(item.quantity * item.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between rounded-2xl bg-[#421423] p-4 text-white">
        <div><strong>Total</strong><p className="text-sm text-rose-100 capitalize">{order.paymentMethod} · {order.paymentStatus}</p></div>
        <strong>{money(order.totalAmount)}</strong>
      </div>
      {address && <div className="flex gap-3 rounded-2xl border p-4 text-sm break-words">
        <MapPin size={18} className="shrink-0"/><div className="min-w-0"><strong>Delivery address</strong>
          <p>{[address.address,address.city,address.pincode].filter(Boolean).join(", ")}</p>
          <p>{address.phone}</p><p>{address.notes}</p>
        </div>
      </div>}
    </DialogContent>
  );
}
