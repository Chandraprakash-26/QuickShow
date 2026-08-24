import { createContext, useContext, useEffect, useState } from "react";
import axios from 'axios'
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth, useUser } from "@clerk/react";
import toast from "react-hot-toast";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000'

export const AppContext = createContext()

export const AppProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false)
  const [isAdminLoading, setIsAdminLoading] = useState(true)
  const [shows, setShows] = useState([])
  const [favoriteMovies, setFavoriteMovies] = useState([])
  const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/original';
  const currency = import.meta.env.VITE_CURRENCY || '₹';

  const { user, isLoaded: isUserLoaded } = useUser()
  const { getToken, isLoaded: isAuthLoaded } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const getAuthHeaders = async () => {
    try {
      const token = await getToken();
      return {
        Authorization: token ? `Bearer ${token}` : '',
        'x-user-id': user?.id || ''
      };
    } catch {
      return {
        'x-user-id': user?.id || ''
      };
    }
  };

  // Axios interceptor to ensure auth headers are attached to all requests when user is logged in
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(async (config) => {
      try {
        if (user?.id) {
          config.headers['x-user-id'] = user.id;
          const token = await getToken();
          if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
          }
        }
      } catch {
        // Proceed even if token retrieval fails
      }
      return config;
    });

    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, [user, getToken]);

  const fetchIsAdmin = async () => {
    if (!user) {
      setIsAdmin(false);
      setIsAdminLoading(false);
      return false;
    }

    setIsAdminLoading(true);
    try {
      const headers = await getAuthHeaders();
      const { data } = await axios.get('/api/admin/is-admin', { headers });
      const adminStatus = Boolean(data && data.isAdmin);
      setIsAdmin(adminStatus);
      setIsAdminLoading(false);

      if (!adminStatus && location.pathname.startsWith('/admin')) {
        navigate('/');
        toast.error('You are not authorized to access admin dashboard');
      }
      return adminStatus;
    } catch {
      setIsAdmin(false);
      setIsAdminLoading(false);
      if (location.pathname.startsWith('/admin')) {
        navigate('/');
        toast.error('You are not authorized to access admin dashboard');
      }
      return false;
    }
  };

  const fetchShows = async () => {
    try {
      const { data } = await axios.get('/api/show/all');
      if (data.success) {
        setShows(data.shows || []);
      }
    } catch (error) {
      console.error("Fetch shows error:", error.message);
    }
  };

  const fetchFavoriteMovies = async () => {
    try {
      const headers = await getAuthHeaders();
      const { data } = await axios.get('/api/user/favorites', { headers });

      if (data.success) {
        setFavoriteMovies(data.movies || []);
      }
    } catch (error) {
      console.error("Favorites fetch notice:", error.message);
    }
  };

  useEffect(() => {
    fetchShows();
  }, []);

  useEffect(() => {
    if (isUserLoaded && isAuthLoaded) {
      if (user) {
        fetchIsAdmin();
        fetchFavoriteMovies();
      } else {
        setIsAdmin(false);
        setIsAdminLoading(false);
        setFavoriteMovies([]);
      }
    }
  }, [user, isUserLoaded, isAuthLoaded]);

  const value = {
    axios,
    fetchIsAdmin,
    fetchShows,
    getAuthHeaders,
    user,
    isUserLoaded,
    isAuthLoaded,
    getToken,
    navigate,
    isAdmin,
    isAdminLoading,
    shows,
    favoriteMovies,
    fetchFavoriteMovies,
    image_base_url,
    currency
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
