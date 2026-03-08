import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authUtils } from '../utils/auth'
import { productUtils } from '../utils/products'
import { generateQRDataURL } from '../utils/qrPrint'
import Header from '../components/Header'
import type { AuthUser } from '../types/user'
import type { Product } from '../types/product'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    const currentUser = authUtils.getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    setUser(currentUser)
    
    // Load user's products
    const userProducts = productUtils.getUserProducts()
    setProducts(userProducts)
  }, [navigate])

  const handlePrintQR = async (product: Product) => {
    try {
      // Generate QR code as data URL
      const qrDataURL = await generateQRDataURL(product.qrCode)
      
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Print QR Code - ${product.name}</title>
              <style>
                body {
                  margin: 0;
                  padding: 20px;
                  font-family: Arial, sans-serif;
                }
                .print-container {
                  width: 300px;
                  min-height: 400px;
                  margin: 0 auto;
                  padding: 20px;
                  background: white;
                  border: 1px solid #ddd;
                  page-break-after: always;
                }
                .text-center { text-align: center; }
                .text-lg { font-size: 1.125rem; }
                .text-xl { font-size: 1.25rem; }
                .font-bold { font-weight: bold; }
                .text-gray-900 { color: #111827; }
                .text-gray-600 { color: #4b5563; }
                .text-green-600 { color: #059669; }
                .text-gray-500 { color: #6b7280; }
                .text-gray-400 { color: #9ca3af; }
                .text-xs { font-size: 0.75rem; }
                .text-sm { font-size: 0.875rem; }
                .mb-6 { margin-bottom: 1.5rem; }
                .mt-4 { margin-top: 1rem; }
                .mt-2 { margin-top: 0.5rem; }
                .space-y-2 > * + * { margin-top: 0.5rem; }
                .break-words { word-wrap: break-word; }
                .border-2 { border-width: 2px; }
                .border-gray-300 { border-color: #d1d5db; }
                .p-4 { padding: 1rem; }
                .bg-white { background-color: white; }
                @media print {
                  .print-container {
                    page-break-after: always;
                    margin: 0;
                    padding: 20px;
                  }
                  .print-container:last-child {
                    page-break-after: auto;
                  }
                }
              </style>
            </head>
            <body>
              <div class="print-container text-center">
                <div class="mb-6">
                  <div class="border-2 border-gray-300 p-4 bg-white" style="display: inline-block;">
                    <img src="${qrDataURL}" alt="QR Code" style="width: 180px; height: 180px;" />
                  </div>
                </div>
                <div class="space-y-2">
                  <h3 class="text-lg font-bold text-gray-900 break-words">${product.name}</h3>
                  <p class="text-sm text-gray-600" style="min-height: 3rem;">${product.description}</p>
                  <div class="text-xl font-bold text-green-600">$${product.price.toFixed(2)}</div>
                  <div class="text-xs text-gray-500 mt-4">QR Code: ${product.qrCode}</div>
                  <div class="text-xs text-gray-400 mt-2">Scan to view product details</div>
                </div>
              </div>
              <script>
                // Trigger print after content loads
                window.onload = function() {
                  setTimeout(() => {
                    window.print();
                    window.close();
                  }, 500);
                };
              </script>
            </body>
          </html>
        `)
        printWindow.document.close()
      }
    } catch (error) {
      console.error('Error generating QR code for printing:', error)
      // Fallback to simple text-based print
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Print QR Code - ${product.name}</title>
              <style>
                body { margin: 0; padding: 20px; font-family: monospace; }
                .print-container { width: 300px; margin: 0 auto; padding: 20px; }
              </style>
            </head>
            <body>
              <div class="print-container text-center">
                <div style="border: 2px solid #ccc; padding: 20px; margin-bottom: 20px;">
                  <div style="font-size: 8px; letter-spacing: 2px; line-height: 1.2;">
                    ${product.qrCode}
                  </div>
                </div>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div style="font-size: 18px; font-weight: bold;">$${product.price.toFixed(2)}</div>
              </div>
              <script>
                window.onload = function() {
                  setTimeout(() => { window.print(); window.close(); }, 500);
                };
              </script>
            </body>
          </html>
        `)
        printWindow.document.close()
      }
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} showLogout={true} />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Products</h2>
              
              <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/products/add')}
                  className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-3 rounded-md font-medium inline-flex items-center"
                >
                  <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Product
                </button>
                <button
                  onClick={() => navigate('/scan-qr')}
                  className="bg-green-600 text-white hover:bg-green-700 px-6 py-3 rounded-md font-medium inline-flex items-center"
                >
                  <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Scan QR Code
                </button>
              </div>

              {products.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📦</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products yet</h3>
                  <p className="text-gray-600 mb-4">Create your first product to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <div key={product.id} className="bg-white p-6 rounded-lg shadow border border-gray-200 h-full flex flex-col">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-2xl font-bold text-green-600">${product.price.toFixed(2)}</span>
                        <span className="text-xs text-gray-500">{product.qrCode}</span>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/products/${product.id}`)}
                          className="flex-1 bg-blue-600 text-white hover:bg-blue-700 px-3 py-2 rounded text-sm font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => navigate(`/products/${product.id}/edit`)}
                          className="flex-1 bg-gray-600 text-white hover:bg-gray-700 px-3 py-2 rounded text-sm font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handlePrintQR(product)}
                          className="flex-1 bg-green-600 text-white hover:bg-green-700 px-3 py-2 rounded text-sm font-medium"
                        >
                          Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <div className="text-blue-600 text-3xl font-bold mb-2">{products.length}</div>
                  <div className="text-gray-600 text-sm">Total Products</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <div className="text-green-600 text-3xl font-bold mb-2">{products.reduce((sum, p) => sum + p.price, 0).toFixed(2)}</div>
                  <div className="text-gray-600 text-sm">Total Value</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                  <div className="text-purple-600 text-3xl font-bold mb-2">{products.length}</div>
                  <div className="text-gray-600 text-sm">Active QR Codes</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
