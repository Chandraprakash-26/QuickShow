import { useEffect } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import axios from 'axios'

const Loading = () => {
  const { nextUrl } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true;
    const handleRedirect = async () => {
      const sessionId = searchParams.get('session_id')
      if (sessionId) {
        try {
          await axios.get(`/api/booking/verify?session_id=${sessionId}`)
        } catch (err) {
          console.error("Error verifying booking session:", err)
        }
      }

      if (isMounted) {
        navigate(nextUrl ? `/${nextUrl}` : '/my-bookings')
      }
    }

    if (nextUrl) {
      const timer = setTimeout(handleRedirect, 1500)
      return () => {
        isMounted = false;
        clearTimeout(timer)
      }
    }
  }, [nextUrl, searchParams])

  return (
    <div className='flex flex-col items-center justify-center h-[70vh] gap-4'>
      <div className='animate-spin rounded-full h-14 w-14 border-4 border-primary/20 border-t-primary'></div>
      <p className='text-sm text-slate-500 font-medium'>Loading QuickShow...</p>
    </div>
  )
}

export default Loading
