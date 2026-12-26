import { clerkKey } from "@/lib/clerk";
import { SignIn, SignUp } from "@clerk/react"
import { useState } from "react"
import { useLocation } from "react-router-dom"

export default function AuthPanel() {
  const { state } = useLocation()
  const [registering, setRegistering] = useState(Boolean(state?.register))
  if (!clerkKey) return <p role="alert">Sign in is temporarily unavailable.</p>
  const from = state?.from
  const destination = ["/shop/home", "/shop/listing", "/shop/search", "/shop/account", "/shop/checkout", "/shop/payment-success"].includes(from?.pathname)
    ? from.pathname + (from.search || "") : "/shop/home"
  const url = new URL(destination, window.location.origin)
  if (state?.productId) url.searchParams.set("resumeCart", state.productId)
  const common = {
    routing: "virtual",
    forceRedirectUrl: url.href,
    appearance: {
      elements: {
        footerAction: { display: "none" },
        rootBox: { width: "100%" },
        cardBox: { width: "100%", boxShadow: "none" },
      },
    },
  }
  return (
    <div className="space-y-3">
      <div role="group" aria-label="Account access" className="grid grid-cols-2 rounded-xl bg-stone-100 p-1">
        {["Login", "Register"].map(label => {
          const isRegister = label === "Register"
          return (
            <button key={label} type="button" aria-pressed={registering === isRegister}
              onClick={() => setRegistering(isRegister)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-white aria-pressed:bg-[#52172a] aria-pressed:text-white focus-visible:outline-offset-2">
              {label}
            </button>
          )
        })}
      </div>
      {state?.productId && <p className="text-center text-sm text-stone-600">Continue to add this product to your cart.</p>}
      {registering
        ? <SignUp {...common} signInForceRedirectUrl={url.href} />
        : <SignIn {...common} withSignUp={false} transferable signUpForceRedirectUrl={url.href} />}
    </div>
  )
}
