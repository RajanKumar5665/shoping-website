import { Pencil, Trash2 } from "lucide-react";
export default function AddressCard({ addressInfo: item, handleEditAddress, handleDeleteAddress, setCurrentSelectedAddress, selectedId }) {
  const selected = selectedId?._id === item._id;
  const details = <span className="grid min-w-0 gap-1 break-words">
    <strong className="text-stone-900">{item.address}</strong>
    <span>{item.city}, {item.pincode}</span>
    <span>{item.phone}</span>
    {item.notes && <span className="text-xs">{item.notes}</span>}
  </span>;
  return (
    <article className={"rounded-2xl border p-4 text-sm text-stone-600 transition hover:border-[#aa7c85] " + (selected ? "border-[#862345] bg-rose-50/60 ring-1 ring-[#862345]" : "bg-white")}>
      {setCurrentSelectedAddress ?
        <label className="flex cursor-pointer items-start gap-3">
          <input type="radio" name="delivery" className="mt-1 accent-[#52172a]" checked={selected}
            onChange={()=>setCurrentSelectedAddress(item)}/>{details}
        </label> : details}
      <div className="mt-4 flex gap-5 border-t pt-3 text-xs font-medium">
        <button className="inline-flex items-center gap-1" onClick={()=>handleEditAddress(item)}><Pencil size={13}/> Edit</button>
        <button className="inline-flex items-center gap-1 text-red-800" onClick={()=>handleDeleteAddress(item)}><Trash2 size={13}/> Delete</button>
      </div>
    </article>
  );
}
