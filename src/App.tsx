import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useApp } from './lib/store'
import { homeFor } from './lib/home'
import type { Role } from './lib/types'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Signup from './pages/Signup'
import BuyerHome from './pages/buyer/BuyerHome'
import CategoryPage from './pages/buyer/CategoryPage'
import QuantityPage from './pages/buyer/QuantityPage'
import LocationPage from './pages/buyer/LocationPage'
import ResultsPage from './pages/buyer/ResultsPage'
import ListingPage from './pages/buyer/ListingPage'
import ReceivePage from './pages/buyer/ReceivePage'
import RequestPage from './pages/buyer/RequestPage'
import TrackPage from './pages/buyer/TrackPage'
import MyOrders from './pages/buyer/MyOrders'
import Profile from './pages/Profile'
import Alerts from './pages/Alerts'
import SellerHome from './pages/seller/SellerHome'
import AddCrop from './pages/seller/AddCrop'
import SellerRequest from './pages/seller/SellerRequest'
import SellerOrder from './pages/seller/SellerOrder'
import SellerOrders from './pages/seller/SellerOrders'
import Admin from './pages/admin/Admin'

function Guard({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/" replace />
  if (roles && !roles.includes(user.activeRole)) return <Navigate to={homeFor(user.activeRole)} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/b" element={<Guard roles={['BUYER', 'SELLER']}><BuyerHome /></Guard>} />
      <Route path="/b/category/:catId" element={<Guard roles={['BUYER', 'SELLER']}><CategoryPage /></Guard>} />
      <Route path="/b/qty/:cropId" element={<Guard roles={['BUYER', 'SELLER']}><QuantityPage /></Guard>} />
      <Route path="/b/location" element={<Guard roles={['BUYER', 'SELLER']}><LocationPage /></Guard>} />
      <Route path="/b/results" element={<Guard roles={['BUYER', 'SELLER']}><ResultsPage /></Guard>} />
      <Route path="/b/listing/:id" element={<Guard roles={['BUYER', 'SELLER']}><ListingPage /></Guard>} />
      <Route path="/b/receive/:id" element={<Guard roles={['BUYER', 'SELLER']}><ReceivePage /></Guard>} />
      <Route path="/b/request/:id" element={<Guard roles={['BUYER', 'SELLER']}><RequestPage /></Guard>} />
      <Route path="/b/order/:id" element={<Guard roles={['BUYER', 'SELLER']}><TrackPage /></Guard>} />
      <Route path="/b/orders" element={<Guard roles={['BUYER', 'SELLER']}><MyOrders /></Guard>} />

      <Route path="/s" element={<Guard roles={['SELLER']}><SellerHome /></Guard>} />
      <Route path="/s/add" element={<Guard roles={['SELLER']}><AddCrop /></Guard>} />
      <Route path="/s/orders" element={<Guard roles={['SELLER']}><SellerOrders /></Guard>} />
      <Route path="/s/request/:id" element={<Guard roles={['SELLER']}><SellerRequest /></Guard>} />
      <Route path="/s/order/:id" element={<Guard roles={['SELLER']}><SellerOrder /></Guard>} />

      <Route path="/alerts" element={<Guard><Alerts /></Guard>} />
      <Route path="/profile" element={<Guard><Profile /></Guard>} />
      <Route path="/admin" element={<Guard roles={['ADMIN']}><Admin /></Guard>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
