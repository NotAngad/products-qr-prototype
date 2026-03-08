import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QRScanner from '../components/QRScanner'
import Header from '../components/Header'
import type { Product } from '../types/product'
import { authUtils } from '../utils/auth'

export default function ScanQRPage() {
  const navigate = useNavigate()
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null)
  const [error, setError] = useState('')

  const handleScanSuccess = (product: Product) => {
    setScannedProduct(product)
    setError('')
  }

  const handleScanAnother = () => {
    setScannedProduct(null)
    setError('')
  }

  const handleViewProduct = () => {
    if (scannedProduct) {
      navigate(`/products/${scannedProduct.id}`)
    }
  }

  const user = authUtils.getCurrentUser();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header showLogout user={user} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Scan QR Code</h1>
                <p className="mt-1 text-sm text-gray-600">Scan a product QR code to view details</p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-white hover:text-white"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="px-6 py-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-6">
                {error}
              </div>
            )}

            {!scannedProduct ? (
              <div className="space-y-6">
                <QRScanner 
                  onScanSuccess={handleScanSuccess}
                />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-100 rounded-full p-2 mr-3">
                      <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-green-900">Product Found!</h3>
                      <p className="text-green-700">QR code scanned successfully</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Product Details</h3>
                  <div className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Name</dt>
                      <dd className="mt-1 text-sm text-gray-900">{scannedProduct.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Description</dt>
                      <dd className="mt-1 text-sm text-gray-900">{scannedProduct.description}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Price</dt>
                      <dd className="mt-1 text-sm text-gray-900">${scannedProduct.price.toFixed(2)}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">QR Code</dt>
                      <dd className="mt-1 text-sm text-gray-900">{scannedProduct.qrCode}</dd>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleScanAnother}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-900 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Scan Another
                  </button>
                  <button
                    onClick={handleViewProduct}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    View Full Details
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
