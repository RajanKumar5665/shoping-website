import React, { useEffect, useState } from "react";
import { MapPin, Plus, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { addressFormControls } from "@/config";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { addNewAddress } from "@/store/shop/address-slice";
import { fetchAllAddresses } from "@/store/shop/address-slice";
import { editaAddress } from "@/store/shop/address-slice";
import { deleteAddress } from "@/store/shop/address-slice";
import { toast } from "sonner";
import AddressCard from "./AddressCard";

const initialAddressFormData = {
  address: "",
  city: "",
  pincode: "",
  phone: "",
  notes: "",
};

const Address = ({setCurrentSelectedAddress, selectedId}) => {
  const [formData, setFormData] = useState(initialAddressFormData);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const userId = user?._id || user?.userId || user?.id;
  // console.log("User Info: ", user.userId);
  const { addressList, isLoading } = useSelector((state) => state.address);
  // console.log("Address List from Store: ", addressList);

  const [showForm,setShowForm] = useState(false);
  const [saving,setSaving] = useState(false);
  const addresses = (addressList || []).filter(item => item.userId === userId);
  useEffect(() => {
    if (userId) dispatch(fetchAllAddresses(userId));
  }, [dispatch,userId]);

  function closeForm() {
    setShowForm(false);
    setCurrentEditedId(null);
    setFormData(initialAddressFormData);
  }

  async function handleManageAddress(event) {
    event.preventDefault();
    if (saving) return;
    if (Object.entries(formData).some(([key, value]) => key !== "notes" && !String(value).trim())) {
      return toast.error("Complete the address, city, pincode and phone fields");
    }
    if (!currentEditedId && addresses.length >= 3) return toast.error("You can save up to 3 addresses");
    setSaving(true);
    const result = await dispatch(currentEditedId
      ? editaAddress({ userId,addressId:currentEditedId,formData })
      : addNewAddress({ ...formData,userId }));
    setSaving(false);
    if (!result.payload?.success) return toast.error("Could not save address");
    if (!currentEditedId || selectedId?._id === currentEditedId) {
      setCurrentSelectedAddress?.(currentEditedId ? { ...selectedId, ...formData } : result.payload.data);
    }
    closeForm();
    dispatch(fetchAllAddresses(userId));
    toast.success("Address saved");
  }

  async function remove(item) {
    if (!window.confirm("Delete this saved address?")) return;
    const result = await dispatch(deleteAddress({userId,addressId:item._id}));
    if (!result.payload?.success) return toast.error("Could not delete address");
    if (item._id === selectedId?._id) setCurrentSelectedAddress?.(null);
    if (item._id === currentEditedId) closeForm();
    dispatch(fetchAllAddresses(userId));
    toast.success("Address deleted");
  }

  const checkout = Boolean(setCurrentSelectedAddress);
  const autofill = {address: "street-address", city: "address-level2", phone: "tel", pincode: "postal-code"};
  return <section className="shop-panel store-enter space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 font-serif text-2xl text-[#421423]">
        <span className="grid size-10 place-items-center rounded-full bg-[#f7eae5]"><MapPin size={19}/></span>
        {checkout ? "Delivery address" : "Saved addresses"}
      </h2>
      {addresses.length > 0 && addresses.length < 3 &&
        <button className="inline-flex items-center gap-1 rounded-full border px-4 py-2 text-sm font-semibold text-[#52172a] hover:bg-rose-50" onClick={()=>setShowForm(true)}><Plus size={15}/> Add address</button>}
    </div>
    {!addresses.length && (isLoading ? <p role="status">Loading addresses…</p> :
      <button className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#ba939f] bg-[#fdf8f6] py-8 font-medium text-[#52172a] hover:bg-rose-50" onClick={()=>setShowForm(true)}>
        <Plus size={18}/> Add delivery address
      </button>)}
    <div className="grid gap-3 empty:hidden sm:grid-cols-2">
      {addresses.map(item=><AddressCard key={item._id} addressInfo={item} selectedId={selectedId}
        setCurrentSelectedAddress={setCurrentSelectedAddress} handleDeleteAddress={remove}
        handleEditAddress={address=>{
          setCurrentEditedId(address._id);
          setFormData(Object.fromEntries(Object.keys(initialAddressFormData).map(key=>[key,address[key] ?? ""])));
          setShowForm(true);
        }}/>)}
    </div>
    <Dialog open={showForm} onOpenChange={open=>{if (!open && !saving) closeForm()}}>
      <DialogContent aria-describedby={undefined} className="max-h-[92dvh] w-[94vw] max-w-lg overflow-y-auto rounded-3xl p-6 sm:rounded-3xl sm:p-8">
        <div>
          <p className="shop-kicker mb-2">Delivery details</p>
          <DialogTitle className="font-serif text-3xl font-normal text-[#421423]">{currentEditedId ? "Edit address" : "Add an address"}</DialogTitle>
        </div>
        <form onSubmit={handleManageAddress} className="grid grid-cols-2 gap-4">
          {addressFormControls.map(({name,label,placeholder})=>{
            const Field = name === "notes" ? "textarea" : "input";
            return <label key={name} className={"grid min-w-0 gap-2 text-sm font-medium " + (["city","pincode"].includes(name) ? "" : "col-span-2")}>
              {name === "notes" ? "Delivery notes (optional)" : label}
              <Field required={name !== "notes"} autoComplete={autofill[name]} disabled={saving}
                name={name} inputMode={name === "pincode" ? "numeric" : name === "phone" ? "tel" : undefined}
                className="min-w-0 rounded-xl border bg-stone-50 p-3 font-normal outline-none transition focus:border-[#855063] focus:bg-white focus:ring-2 focus:ring-rose-100"
                value={formData[name]} placeholder={name === "address" ? "House number, street and area" : placeholder}
                onChange={event=>setFormData({...formData,[name]:event.target.value})}/>
            </label>
          })}
          <button disabled={saving} className="shop-action col-span-2 mt-1"><Check size={17}/>{saving ? "Saving…" : "Save address"}</button>
        </form>
      </DialogContent>
    </Dialog>
  </section>;
}
export default Address;
