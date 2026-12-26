import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, MapPin, Package, UserRound } from "lucide-react";
import { useClerk, useUser } from "@clerk/react";
import Address from "@/components/shopping-view/Address";
import ShopingOrders from "@/components/shopping-view/ShopingOrders";

function ClerkProfile() {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  return <>
    <p className="break-all text-sm text-rose-100">{user?.primaryEmailAddress?.emailAddress}</p>
    <button className="mt-3 inline-flex items-center gap-2 text-sm underline underline-offset-4" onClick={()=>openUserProfile()}>
      <UserRound size={15}/> Manage profile
    </button>
  </>;
}

export default function Account() {
  const { user } = useSelector(state=>state.auth);
  const [params,setParams] = useSearchParams();
  const address = params.get("tab") === "addresses";
  return (
    <div className="shop-shell">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        <section className="store-enter flex flex-wrap items-center gap-5 rounded-3xl bg-gradient-to-br from-[#391023] to-[#802c45] p-6 text-white md:p-10">
          <div className="grid size-16 place-items-center rounded-full bg-[#f8e7de] font-serif text-3xl text-[#52172a]">{user?.userName?.[0]?.toUpperCase()}</div>
          <div className="min-w-0 flex-1 basis-48">
            <p className="text-xs uppercase tracking-[.2em] text-rose-200">My account</p>
            <h1 className="my-1 break-words font-serif text-3xl md:text-4xl">{user?.userName}</h1>
            {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? <ClerkProfile/> : <p>{user?.email}</p>}
          </div>
          <Link className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 text-sm hover:bg-white/10" to="/shop/listing">Continue shopping <ArrowRight size={16}/></Link>
        </section>
        <div className="mt-8 grid items-start gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Account sections" className="flex gap-2 md:flex-col">
            {[[Package,"My orders",false],[MapPin,"Addresses",true]].map(([Icon,label,isAddress])=>(
              <button key={label} aria-pressed={address===isAddress} onClick={()=>setParams(isAddress?{tab:"addresses"}:{})}
                className="flex flex-1 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-stone-600 hover:bg-white aria-pressed:bg-[#f2e4df] aria-pressed:text-[#52172a]">
                <Icon size={18}/>{label}
              </button>
            ))}
          </nav>
          {address ? <Address/> : <ShopingOrders/>}
        </div>
      </div>
    </div>
  );
}
