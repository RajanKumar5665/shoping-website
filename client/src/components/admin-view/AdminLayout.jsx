import React from 'react'
import { Outlet } from 'react-router-dom'
import AdminHeader from './AdminHeader'
import AdminSidebar from './AdminSidebar'
import { useState } from 'react'


const AdminLayout = () => {
  
    const [openSidebar, setOpenSidebar] = useState(false);
  return (
    <div className='flex min-h-screen w-full'>
        {/* {admin sidebar} */}
        <AdminSidebar open={openSidebar} setOpen={setOpenSidebar} />
        <div className='flex min-w-0 flex-1 flex-col'>
            {/* admin Header */}
            <AdminHeader setOpenSidebar={setOpenSidebar} />
            <main className='flex-1 flex-col flex bg-[#faf8f6] p-4 sm:p-7 lg:p-9'>
                <Outlet />
            </main>
        </div>
      
    </div>
  )
}

export default AdminLayout
