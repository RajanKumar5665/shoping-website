import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Banknote, CreditCard, ShoppingCart } from "lucide-react";
import { money } from "@/lib/orders";
import Address from "@/components/shopping-view/Address";
import CartItemContent from "@/components/shopping-view/CartItemContent";
import { useDispatch, useSelector } from "react-redux";


import { createNewOrder, capturePayment } from "@/store/shop/order-slice";
import { toast } from "sonner";


const Checkout = () => {
  const dispatch = useDispatch();

  const [method, setMethod] = useState("Razorpay");
  const { cartItems, isLoading } = useSelector((state) => state.cartSlice);
  const { user } = useSelector((state) => state.auth);
 
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);



  // Total amount calculate
   const totalCartAmount =
    cartItems && cartItems.items && cartItems.items.length > 0
      ? cartItems.items.reduce(
          (sum, currentItem) =>
            sum +
            (currentItem?.salePrice > 0
              ? currentItem?.salePrice
              : currentItem?.price) *
              currentItem?.quantity,
          0
        )
      : 0;

  const buildOrderData = (paymentMethod) => ({
    userId: user?._id || user?.userId || user?.id,
    cartId: cartItems?._id,
    cartItems: cartItems.items.map((singleCartItem) => ({
      productId: singleCartItem?.productId,
      title: singleCartItem?.title,
      image: singleCartItem?.image,
      price:
        singleCartItem?.salePrice > 0
          ? singleCartItem?.salePrice
          : singleCartItem?.price,
      quantity: singleCartItem?.quantity,
    })),
    addressInfo: {
      addressId: currentSelectedAddress?._id,
      address: currentSelectedAddress?.address,
      city: currentSelectedAddress?.city,
      pincode: currentSelectedAddress?.pincode,
      phone: currentSelectedAddress?.phone,
      notes: currentSelectedAddress?.notes,
    },
    orderStatus: "pending",
    paymentMethod,
    paymentStatus: "pending",
    totalAmount: totalCartAmount,
    orderDate: new Date(),
    orderUpdateDate: new Date(),
    paymentId: "",
    payerId: "",
  });

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  async function handleRazorpayPayment() {
    if (!cartItems?.items?.length) {
      toast("Your cart is empty. Please add items to proceed", {
        variant: "destructive",
      });
      return;
    }
    if (currentSelectedAddress === null) {
      toast("Please select an address to proceed", {
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    const orderData = buildOrderData("Razorpay");
    dispatch(createNewOrder(orderData)).then((data) => {
      if (!data?.payload?.success) {
        toast.error("Could not start payment. Please try again.");
        setIsProcessing(false);
        return;
      }

      loadRazorpayScript().then((isLoaded) => {
        if (!isLoaded) {
          toast.error("Razorpay SDK failed to load");
          setIsProcessing(false);
          return;
        }

        const options = {
          key: data?.payload?.keyId,
          amount: data?.payload?.razorpayOrder?.amount,
          currency: data?.payload?.razorpayOrder?.currency,
          name: "MERN Ecommerce",
          description: "Order Payment",
          order_id: data?.payload?.razorpayOrder?.id,
          handler: function (response) {
            dispatch(
              capturePayment({
                paymentId: response.razorpay_payment_id,
                payerId: response.razorpay_payment_id,
                orderId: data?.payload?.orderId,
                paymentSignature: response.razorpay_signature,
                razorpayOrderId: response.razorpay_order_id,
              })
            ).then((captureResponse) => {
              setIsProcessing(false);
              if (captureResponse?.payload?.success) {
                window.location.href = "/shop/payment-success";
              } else toast.error("Payment verification failed. Check your orders before retrying.");
            });
          },
          modal: { ondismiss: () => setIsProcessing(false) },
          prefill: {
            name: user?.userName || "",
            email: user?.email || "",
          },
          theme: {
            color: "#52172a",
          },
        };

        try {
          new window.Razorpay(options).open();
        } catch {
          toast.error("Unable to open Razorpay");
          setIsProcessing(false);
        }
      });
    });
  }

  function handleCODPayment() {
    if (!cartItems?.items?.length) {
      toast("Your cart is empty. Please add items to proceed", {
        variant: "destructive",
      });
      return;
    }
    if (currentSelectedAddress === null) {
      toast("Please select an address to proceed", {
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    dispatch(createNewOrder(buildOrderData("COD"))).then((data) => {
      setIsProcessing(false);
      if (data?.payload?.success) {
        window.location.href = "/shop/payment-success";
      } else {
        toast.error(data?.payload?.message || "COD order failed");
      }
    });
  }

  const items = cartItems?.items ?? [];
  const quantity = items.reduce((sum,item)=>sum+Number(item.quantity),0);
  const subtotal = items.reduce((sum,item)=>sum+item.price*item.quantity,0);

  return (
    <div className="shop-shell">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <Link to="/shop/listing" className="inline-flex items-center gap-2 text-sm text-stone-600"><ArrowLeft size={15}/> Continue shopping</Link>
        <h1 className="mb-7 mt-4 text-[#421423] font-serif text-4xl tracking-tight sm:text-5xl">Checkout</h1>
        {!items.length ? <div className="shop-panel py-14 text-center">
          <ShoppingCart className="mx-auto mb-4" size={36}/>
          <h2 className="font-serif text-2xl">{isLoading ? "Loading your cart…" : "Your cart is empty"}</h2>
          {!isLoading && <Link to="/shop/listing" className="shop-action mt-5">Explore products</Link>}
        </div> : <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_minmax(390px,1fr)]">
          <fieldset disabled={isProcessing} className="min-w-0 space-y-5">
            <Address setCurrentSelectedAddress={setCurrentSelectedAddress} selectedId={currentSelectedAddress}/>
            <section className="shop-panel store-enter space-y-3">
              <h2 className="flex items-center gap-3 pb-2 font-serif text-2xl text-[#421423]"><span className="grid size-10 place-items-center rounded-full bg-[#f7eae5]"><CreditCard size={19}/></span>Payment method</h2>
              {[[CreditCard,"Razorpay","Pay online","Continue to Razorpay"],[Banknote,"COD","Cash on delivery","Pay when your order arrives"]].map(([Icon,id,label,note])=>
                <label key={id} className="flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition hover:border-[#aa7c85] has-[:checked]:ring-1 has-[:checked]:ring-[#732541] has-[:checked]:border-[#732541] has-[:checked]:bg-rose-50/60">
                  <Icon className="text-[#52172a]"/>
                  <span className="flex-1 text-sm"><strong>{label}</strong><span className="block text-xs text-stone-500">{note}</span></span>
                  <input type="radio" name="payment" className="accent-[#52172a]" checked={method===id} onChange={()=>setMethod(id)}/>
                </label>
              )}
            </section>
          </fieldset>
          <aside className="shop-panel store-enter space-y-5 overflow-hidden lg:sticky lg:top-24">
            <div className="-mx-5 -mt-5 flex items-center justify-between bg-gradient-to-r from-[#421423] to-[#732541] px-6 py-5 text-white sm:-mx-6 sm:-mt-6">
              <h2 className="font-serif text-2xl">Order summary</h2>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs text-white">{quantity} {quantity===1?"item":"items"}</span>
            </div>
            <fieldset disabled={isProcessing || isLoading} className="grid min-w-0 max-h-[42vh] gap-3 overflow-y-auto">
              {items.map(item=><CartItemContent key={item.productId} cartItem={item}/>)}
            </fieldset>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span>{money(subtotal)}</div>
              {subtotal > totalCartAmount && <div className="flex justify-between text-emerald-700"><span>Discount</span>−{money(subtotal-totalCartAmount)}</div>}
              <div className="flex justify-between border-t border-dashed pt-4 text-xl font-semibold text-[#52172a]"><span>Total</span>{money(totalCartAmount)}</div>
            </div>
            {!currentSelectedAddress && <p className="text-sm text-stone-600">Select or save a delivery address to continue.</p>}
            <button disabled={isProcessing || !currentSelectedAddress || isLoading}
              className="shop-action w-full py-4 motion-safe:active:scale-[.98]" onClick={method==="COD"?handleCODPayment:handleRazorpayPayment}>
              {isProcessing ? "Processing…" : method==="COD" ? "Place order · " + money(totalCartAmount) : "Pay " + money(totalCartAmount)}
            </button>
          </aside>
        </div>}
      </div>
    </div>
  );
}
export default Checkout;
