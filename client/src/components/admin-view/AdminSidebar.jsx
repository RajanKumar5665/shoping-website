import { LayoutDashboard, Package, ShoppingBag, ClipboardList } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";

function Navigation({ onSelect }) {
  return <>
    <div className="flex items-center gap-2 font-serif text-2xl"><ShoppingBag/> ECommerce</div>
    <p className="mb-5 mt-12 text-xs uppercase tracking-[.2em] text-rose-200">Store admin</p>
    <nav className="grid gap-2" aria-label="Store management">
      {[[LayoutDashboard,"dashboard","Overview"],[Package,"products","Products"],[ClipboardList,"orders","Orders"]].map(([Icon,path,label])=>
        <NavLink to={"/admin/"+path} key={path} onClick={onSelect}
          className={({isActive})=>"flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium " + (isActive?"bg-white text-[#52172a]":"text-rose-100 hover:bg-white/10")}>
          <Icon size={18}/>{label}
        </NavLink>
      )}
    </nav>
  </>;
}

export default function AdminSidebar({open,setOpen}) {
  return <>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-64 bg-[#381324] pt-12 text-white">
        <SheetTitle className="sr-only">Store management</SheetTitle>
        <Navigation onSelect={()=>setOpen(false)}/>
      </SheetContent>
    </Sheet>
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 bg-[#381324] px-5 py-7 text-white lg:block"><Navigation/></aside>
  </>;
}
