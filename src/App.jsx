import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './App.css'
import AppLayout from './layout/app_layout'
import LandingPage from './pages/landingpage'
import Dashboard from './pages/dashboard'
import Auth from './pages/auth'
import Link from './pages/link'
import RedirectLink from './pages/redirect-link'
import UrlProvider from './context'
import RequireAuth from './components/require-auth'
import ErrorPage from './pages/error-page'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/dashboard',
        element: 
        <RequireAuth>
          <Dashboard />
        </RequireAuth>,
      },
      {
        path: '/auth',
        element: <Auth />,
      },
      {
        path: '/link/:id',
        element:
        <RequireAuth>
           <Link />
        </RequireAuth>,
      },
      {
        path: '*',
        element: <ErrorPage />,
      },
    ],
  },
  {
    path: '/:id',
    element: <RedirectLink />,
  },
])

function App() {
  return <UrlProvider>
        <RouterProvider router={router} />
    </UrlProvider>
}

export default App


