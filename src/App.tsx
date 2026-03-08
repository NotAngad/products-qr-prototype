import { Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import AddProductPage from './pages/AddProductPage'
import ViewProductPage from './pages/ViewProductPage'
import EditProductPage from './pages/EditProductPage'
import ScanQRPage from './pages/ScanQRPage'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/products/add" element={<AddProductPage />} />
        <Route path="/products/:id" element={<ViewProductPage />} />
        <Route path="/products/:id/edit" element={<EditProductPage />} />
        <Route path="/scan-qr" element={<ScanQRPage />} />
      </Routes>
    </div>
  )
}

export default App
