import { clerkKey } from "@/lib/clerk";
import { SignIn } from "@clerk/react"
import { useLocation } from "react-router-dom"

export default function AuthPanel() {
  const { state } = useLocation()
  if (!clerkKey) return <p role="alert">Sign in is temporarily unavailable.</p>
  const from = state?.from
  const destination = ["/shop/home", "/shop/listing", "/shop/search", "/shop/account", "/shop/checkout", "/shop/payment-success"].includes(from?.pathname)
    ? from.pathname + (from.search || "") : "/shop/home"
  const url = new URL(destination, window.location.origin)
  if (state?.productId) url.searchParams.set("resumeCart", state.productId)
  return (
    <div className="space-y-3">
      {state?.productId && <p className="text-center text-sm text-stone-600">Continue to add this product to your cart.</p>}
      <SignIn
        withSignUp
        transferable
        routing="virtual"
        forceRedirectUrl={url.href}
        signUpForceRedirectUrl={url.href}
        appearance={{
          elements: {
            rootBox: { width: "100%" },
            cardBox: { width: "100%", boxShadow: "none" },
          },
        }}
      />
    </div>
  )
}
