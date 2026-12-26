import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ChevronRight, Package, RefreshCw } from "lucide-react";
import { Dialog } from "../ui/dialog";
import { getAllOrdersByUserId } from "@/store/shop/order-slice";
import { getAllOrdersForAdmin } from "@/store/admin/order-slice";
import { money, orderDate, statusLabel, statuses } from "@/lib/orders";
import ShopOrderDetails from "./ShopOrderDetails";
import OrderDetail from "../admin-view/OrderDetail";

export default function ShopingOrders({ admin = false }) {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const userId = user?.userId || user?._id || user?.id;
  const [orders,setOrders] = useState([]);
  const [busy,setBusy] = useState(true);
  const [error,setError] = useState(false);
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("");
  const [selected,setSelected] = useState(null);
  const request = useRef(0);
  const refresh = useCallback(async () => {
    if (!admin && !userId) return;
    const token = ++request.current;
    setBusy(true);
    const result = await dispatch(admin ? getAllOrdersForAdmin() : getAllOrdersByUserId(userId));
    if (token !== request.current) return;
    const list = result.payload?.data;
    setBusy(false);
    setError(!Array.isArray(list));
    if (Array.isArray(list)) setOrders([...list].sort((a,b)=>new Date(b.orderDate)-new Date(a.orderDate)));
  }, [admin, dispatch, userId]);

  useEffect(() => {
    setOrders([]);
    setSelected(null);
    refresh();
    return () => { request.current++; };
  }, [refresh]);

  const order = orders.find(item=>item._id === selected);
  const visible = orders.filter(item => (!filter || filter === item.orderStatus) &&
    [item._id, ...(item.cartItems || []).map(product=>product.title)]
      .some(text=>text?.toLowerCase().includes(query.trim().toLowerCase().replace(/^#/,""))));

  return (
    <section className="store-enter space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-3xl">{admin ? "Orders" : "My orders"}</h2>
        <button onClick={refresh} disabled={busy} className="flex items-center gap-2 text-sm font-medium">
          <RefreshCw size={15} className={busy ? "animate-spin" : ""}/>Refresh
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        <input type="search" aria-label="Search orders" placeholder="Order ID or product name" className="min-w-0 flex-auto rounded-xl border bg-white px-4 py-3 text-sm" value={query} onChange={e=>setQuery(e.target.value)}/>
        <select className="rounded-xl border bg-white px-4 py-3 text-sm" aria-label="Filter by status" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">Could not refresh orders. Try again.</p>}
      {!visible.length && !error && <div className="shop-panel py-12 text-center">
        <Package className="mx-auto mb-3 text-[#52172a]" size={32}/>
        <p>{busy ? "Loading orders…" : orders.length ? "No matching orders" : "No orders yet"}</p>
        {!busy && !admin && !orders.length && <Link className="shop-action mt-4" to="/shop/listing">Browse products</Link>}
      </div>}
      <div className="grid gap-3">
        {visible.map(item=>{
          const first=item.cartItems?.[0];
          return <button key={item._id} onClick={()=>{setSelected(item._id);refresh()}}
            className="flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-4 text-left transition hover:border-[#aa7c85] hover:shadow-sm">
            {first?.image && <img className="size-16 rounded-xl object-cover" alt="" src={first.image}/>}
            <div className="min-w-0 flex-1 basis-36">
              <p className="text-xs text-stone-500">#{item._id.slice(-8).toUpperCase()} · {orderDate(item.orderDate)}</p>
              <p className="my-1 truncate font-semibold">{first?.title || "Order"}{item.cartItems?.length > 1 && " + " + (item.cartItems.length-1) + " more"}</p>
              <p className="text-sm">{money(item.totalAmount)}</p>
            </div>
            <span className="order-badge" data-status={item.orderStatus}>{statusLabel(item.orderStatus)}</span>
            <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-[#52172a]">{admin ? "Manage" : "Track order"}<ChevronRight size={15}/></span>
          </button>
        })}
      </div>
      <Dialog open={Boolean(order)} onOpenChange={open=>{if (!open) setSelected(null)}}>
        {order && <ShopOrderDetails order={order} refresh={refresh} busy={busy}>
          {error && <p role="alert">Showing the last saved status. Refresh failed.</p>}
          {admin && <OrderDetail key={order._id+order.orderStatus} order={order} onSaved={status=>{
            request.current++;
            setBusy(false);
            setOrders(list=>list.map(item=>item._id === order._id ? {...item,orderStatus:status} : item));
          }}/>}
        </ShopOrderDetails>}
      </Dialog>
    </section>
  );
}
