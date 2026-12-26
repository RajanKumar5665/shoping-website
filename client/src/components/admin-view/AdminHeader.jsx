import React, { use } from 'react'
import { Button } from '../ui/button'
import { Menu } from 'lucide-react'
import { LogOut } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '@/store/auth-slice';

const AdminHeader = ({ setOpenSidebar }) => {

   const user = useSelector(state=>state.auth.user);
   const dispatch  = useDispatch();

  function handleLogout() {
    // Add logout logic here
    // console.log("Logout clicked");
    if (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY) return window.Clerk.signOut();
    dispatch(logoutUser());
  }
  return (
     <header className="flex items-center justify-between px-4 py-3 border-b">
      <Button onClick={() => setOpenSidebar(true)} className="lg:hidden">
        <Menu />
        <span className='sr-only'>
          Toggle Menu
        </span>
      </Button>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-4">
        <span className="truncate text-sm font-semibold">{user?.userName}</span>
         <Button
           onClick={handleLogout}
          className='inline-flex gap-2 items-center rounded-full bg-[#52172a] px-4 py-2 text-sm font-medium'>
          <LogOut />
          Logout
         </Button>
      </div>
     </header>
  )
}

export default AdminHeader
