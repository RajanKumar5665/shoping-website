import CommonForm from '@/components/common/CommonForm'
import { loginFormControls } from '@/config'
import { loginUser } from '@/store/auth-slice'
import React, { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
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
        <p className='mt-2'>
          Don't have an account? <Link className='font-medium ml-2 text-primary hover:underline'  state={state} to="/auth/register">Register</Link>
        </p>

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

export default Login
