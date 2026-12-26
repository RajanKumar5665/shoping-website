import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { updateOrderStatus } from "@/store/admin/order-slice";
import { statuses } from "@/lib/orders";

export default function OrderDetail({ order, onSaved }) {
  const [status,setStatus] = useState(order.orderStatus);
  const [saving,setSaving] = useState(false);
  const dispatch = useDispatch();
  async function save() {
    setSaving(true);
    const result = await dispatch(updateOrderStatus({ id: order._id, orderStatus: status }));
    setSaving(false);
    if (!result.payload?.success) return toast.error("Could not update order");
    toast.success("Order status updated");
    onSaved(status);
  }
  return (
    <div className="flex gap-2 flex-wrap">
      <select aria-label="Order status" className="flex-1 rounded-xl border bg-white px-3 py-2 text-sm" value={status}
        disabled={saving} onChange={event=>setStatus(event.target.value)}>
        {statuses.map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select>
      <button className="shop-action" disabled={saving || order.orderStatus === status} onClick={save}>
        {saving ? "Saving…" : "Update status"}
      </button>
    </div>
  );
}
