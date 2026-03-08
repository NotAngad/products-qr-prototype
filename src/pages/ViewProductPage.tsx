import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { productUtils } from '../utils/products'
import QRCodeGenerator from '../components/QRCodeGenerator'
import { generateQRDataURL } from '../utils/qrPrint'
import Header from '../components/Header'
import type { Product } from '../types/product'
import { authUtils } from '../utils/auth'

export default function ViewProductPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) {
      setError('Product ID is required')
      setLoading(false)
      return
    }

    const fetchProduct = () => {
      try {
        const productData = productUtils.getProductById(id)
        if (productData) {
          setProduct(productData)
        } else {
          setError('Product not found')
        }
      } catch (err) {
        setError('Failed to load product')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const handleEdit = () => {
    navigate(`/products/${id}/edit`)
  }

  const handlePrint = async () => {
    if (!product) return
    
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

  if (loading) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-4">
            {error || 'Product not found'}
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-md text-sm font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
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
                <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
                <p className="mt-1 text-sm text-gray-600">Product Details</p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-700 hover:text-gray-900"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Product Information</h3>
                <div className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Name</dt>
                    <dd className="mt-1 text-sm text-gray-900">{product.name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Description</dt>
                    <dd className="mt-1 text-sm text-gray-900">{product.description}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Price</dt>
                    <dd className="mt-1 text-sm text-gray-900">${product.price.toFixed(2)}</dd>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">QR Code Information</h3>
                <div className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">QR Code</dt>
                    <dd className="mt-1">
                      <div className="flex justify-center">
                        <QRCodeGenerator value={product.qrCode} size={200} />
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                    <dd className="mt-1 text-sm text-gray-900">{new Date(product.createdAt).toLocaleDateString()}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                    <dd className="mt-1 text-sm text-gray-900">{new Date(product.updatedAt).toLocaleDateString()}</dd>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end space-x-3">
              <button
                onClick={handlePrint}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-white bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Print QR Code
              </button>
              <button
                onClick={handleEdit}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-white bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Edit Product
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this product?')) {
                    try {
                      const success = productUtils.deleteProduct(id!)
                      if (success) {
                        navigate('/dashboard')
                      } else {
                        setError('Failed to delete product')
                      }
                    } catch (err) {
                      setError('Failed to delete product')
                    }
                  }
                }}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
