import Register from "./Register"
import { SignIn, SignUp } from "@clerk/react"
import CommonForm from '@/components/common/CommonForm'
import { loginFormControls } from '@/config'
import { loginUser } from '@/store/auth-slice'
import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { toast } from 'sonner'

const initialState = {
  email: '',
  password: ''
}

const Login = () => {
  const [formData, setFormData] = useState(initialState);
  const [submitting, setSubmitting] = useState(false)
  const { state } = useLocation()
  const dispatch = useDispatch();


 const onSubmit = async (event) => {
   event.preventDefault()
   if (submitting) return
   setSubmitting(true)

   try {
     const res = await dispatch(loginUser(formData)).unwrap()

     if (state?.productId) return
     toast.success(res.message || 'Logged in successfully!', {
       duration: 2500,
     })
   } catch (error) {
     setSubmitting(false)
     toast.error(
       error?.message || error || 'Something went wrong',
       { duration: 2500 }
     )
   }
 }

  return (
    <div className='mx-auto w-full max-w-md space-y-6'>
      <div className='text-center'>
       <h1 className='text-3xl font-bold tracking-tight text-foreground'>
        {state?.productId ? 'Sign in to add this item to your cart' : 'Sign in to your account'}
       </h1>


      </div>
      <CommonForm isBtnDisabled={submitting} formControls={loginFormControls}
      buttonText={'Sign In'}
      formData={formData}
      setFormData={setFormData}
      onSubmit={onSubmit}
      />
    </div>
  )
}

function ClerkForm({ registering }) {
  const { state } = useLocation()
  const from = state?.from
  const destination = from?.pathname?.startsWith("/shop/")
    ? from.pathname + (from.search || "") : "/shop/home"
  const url = new URL(destination, window.location.origin)
  if (state?.productId) url.searchParams.set("resumeCart", state.productId)
  const props = {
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
  return <>
    <div className="mb-3 text-center">
      <p className="shop-kicker">{registering ? "Register with Clerk" : "Sign in with Clerk"}</p>
      {state?.productId && <p className="mt-1 text-sm text-stone-600">Sign in to add this product to your cart.</p>}
    </div>
    {registering
      ? <SignUp {...props} signInForceRedirectUrl={url.href} />
      : <SignIn {...props} signUpForceRedirectUrl={url.href} />}
  </>
}

export default function AuthPanel({ initialRegister = false }) {
  const [registering, setRegistering] = useState(initialRegister)
  return (
    <div className="space-y-5">
      {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
        ? <ClerkForm registering={registering} />
        : registering
          ? <Register onRegistered={() => setRegistering(false)} />
          : <Login />}
      <p className="text-center text-sm text-stone-600">
        {registering ? "Already have an account?" : "Don't have an account?"}{" "}
        <button type="button" className="font-semibold text-[#52172a] hover:underline"
          onClick={() => setRegistering(value => !value)}>
          {registering ? "Sign in" : "Register"}
        </button>
      </p>
    </div>
  )
}
