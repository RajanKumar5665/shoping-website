import AdminAccess from "./components/admin-view/AdminAccess";
import React, { useEffect } from 'react'
import { Navigate,Routes,Route } from 'react-router-dom'
import Login from './pages/auth/Login.jsx'
import Dashboard from './pages/admin-view/Dashboard.jsx'
import Features from './pages/admin-view/Features.jsx'
import Products from './pages/admin-view/Products.jsx'
import Orders from './pages/admin-view/Orders.jsx'
import Notfound from './pages/not-found/Notfound.jsx'
import ShopingLayout from './components/shopping-view/ShopingLayout.jsx'
import Account from './pages/shopping-view/Account.jsx'
import Checkout from './pages/shopping-view/Checkout.jsx'
import ListingPage from './pages/shopping-view/ListingPage.jsx'
import CheckAuth from './components/common/CheckAuth.jsx'
import UnauthPage from './pages/unauth-page/UnauthPage.jsx' 
import AuthLayout from './components/auth/AuthLayout.jsx'
import { useDispatch, useSelector } from 'react-redux'
import ProductPage from "./pages/shopping-view/ProductPage";
import Home from './pages/shopping-view/Home.jsx'
import AdminLayout from './components/admin-view/AdminLayout.jsx'
import { checkAuth } from './store/auth-slice/index.js'
import PaymentSuccess from './pages/shopping-view/PaymentSuccess.jsx'
import SearchProducts from './pages/shopping-view/SearchProducts.jsx'






const App = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) dispatch(checkAuth());
  }, [dispatch]);


  return (
    <div className='flex flex-col overflow-clip bg-white'>
      {/* common components */}
      <Routes>
        <Route path="/" element={
           <CheckAuth isAuthenticated={isAuthenticated} user={user}>
            <AuthLayout/>
           </CheckAuth>
        }/>
        <Route path="/auth" element={
           <CheckAuth isAuthenticated={isAuthenticated} user={user}>
            <AuthLayout/>
           </CheckAuth>
        }>
         <Route path="login" element={<Login/>}/>
         <Route path="register" element={<Login initialRegister/>}/>
        </Route>
        <Route path="/admin/login" element={<AdminAccess key="login" />} />
        <Route path="/admin" element={<AdminAccess key="protected"><AdminLayout /></AdminAccess>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard/>}/>
          <Route path="products" element={<Products/>}/>
          <Route path="orders" element={<Orders/>}/>
          <Route path="features" element={<Features/>}/>
        </Route>
        <Route path='/shop' element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user}>
              <ShopingLayout/>
            </CheckAuth>
        }>
          <Route path='product/:id' element={<ProductPage/>}/>
         <Route path='home' element={<Home/>}/>
         <Route path='account' element={<Account/>}/>
         <Route path='checkout' element={<Checkout/>}/>
         <Route path='listing' element={<ListingPage/>}/>
          <Route path='payment-success' element={<PaymentSuccess/>}/>
          <Route path='/shop/search' element={<SearchProducts/>}/>
        </Route>
        <Route path='/unauth-page' element={<UnauthPage/>} />
         <Route path='*'  element={<Notfound/>} />
      </Routes>
    </div>
  )
}

export default App
