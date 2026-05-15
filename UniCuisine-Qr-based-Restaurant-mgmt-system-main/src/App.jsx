import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Menu from './pages/Menu'
import TrackOrder from './pages/TrackOrder'
import KitchenDashboard from './pages/KitchenDashboard'
import AdminLayout from './pages/admin/AdminLayout'
import Overview from './pages/admin/Overview'
import MenuManager from './pages/admin/MenuManager'
import TablesQR from './pages/admin/TablesQR'
import AdminOrders from './pages/admin/Orders'

function App() {
  return (
    <div className="min-h-screen bg-[#FDF2C5] selection:bg-red-500/20 selection:text-red-700">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu/:tableId" element={<Menu />} />
        <Route path="/track/:orderId" element={<TrackOrder />} />
        <Route path="/kitchen" element={<KitchenDashboard />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="menu" element={<MenuManager />} />
          <Route path="tables" element={<TablesQR />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
