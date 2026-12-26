import apiClient, { setAdminToken } from '@/lib/apiClient'
import { Button } from '../ui/button'
import { Menu } from 'lucide-react'
import { LogOut } from 'lucide-react'


const AdminHeader = ({ setOpenSidebar }) => {

  async function handleLogout() {
    try {
      await apiClient.post("/api/manage/logout", {}, { timeout: 5000 });
    } finally {
      setAdminToken(null);
      window.location.replace("/admin/login");
    }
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
        <span className="truncate text-sm font-semibold">Store admin</span>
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
