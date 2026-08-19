import AdminNavbar from '../../components/admin/AdminNavbar'
import AdminSideBar from '../../components/admin/AdminSideBar'
import { Outlet } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { useEffect } from 'react'
import Loading from '../../components/Loading'

const Layout = () => {
  const { isAdmin, isAdminLoading, fetchIsAdmin } = useAppContext()

  useEffect(() => {
    fetchIsAdmin()
  }, [])

  if (isAdminLoading) {
    return <Loading />
  }

  return isAdmin ? (
    <>
      <AdminNavbar />
      <div className='flex'>
        <AdminSideBar />
        <div className='flex-1 px-4 py-10 md:px-10 h-[calc(100vh-64px)] overflow-y-auto'>
          <Outlet />
        </div>
      </div>
    </>
  ) : null
}

export default Layout
