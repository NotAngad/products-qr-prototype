import { useEffect, useRef, useState } from 'react'
import QrScanner from 'qr-scanner'
import { productUtils } from '../utils/products'
import type { Product } from '../types/product'

interface QRScannerProps {
  onScanSuccess: (product: Product) => void
}

export default function QRScanner({ onScanSuccess }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanner, setScanner] = useState<QrScanner | null>(null)
  const [hasCamera, setHasCamera] = useState(true)

  useEffect(() => {
    if (!videoRef.current) return

    const initScanner = async () => {
      try {
        const qrScanner = new QrScanner(
          videoRef.current!,
          (result: QrScanner.ScanResult) => {
            handleScanResult(result.data)
          },
          {
            highlightScanRegion: true,
            highlightCodeOutline: true,
          }
        )

        setScanner(qrScanner)
        
        // Check camera availability
        const hasCamera = await QrScanner.hasCamera()
        setHasCamera(hasCamera)

        if (hasCamera) {
          await qrScanner.start()
          setIsScanning(true)
        }
      } catch (error) {
        console.error('Failed to initialize QR scanner:', error)
        setHasCamera(false)
        console.error('Failed to access camera. Please ensure camera permissions are granted.')
      }
    }

    initScanner()

    return () => {
      if (scanner) {
        scanner.stop()
        scanner.destroy()
      }
    }
  }, [])

  const handleScanResult = async (qrData: string) => {
    try {
      // Parse QR code data
      const data = JSON.parse(qrData)
      
      if (data.type === 'product' && data.id) {
        // Find product by QR code ID
        const allProducts = productUtils.getAllProducts()
        const product = allProducts.find(p => p.qrCode === data.id)
        
        if (product) {
          // Check if product belongs to current user
          const currentUser = JSON.parse(localStorage.getItem('qr-prototype-current-user') || '{}')
          if (product.userId === currentUser.id) {
            onScanSuccess(product)
          } else {
            console.error('Product not found in your account')
          }
        } else {
          console.error('Product not found')
        }
      } else {
        console.error('Invalid QR code format')
      }
    } catch (error) {
      // Try to find product by QR code string directly (for backward compatibility)
      const allProducts = productUtils.getAllProducts()
      const product = allProducts.find(p => p.qrCode === qrData)
      
      if (product) {
        const currentUser = JSON.parse(localStorage.getItem('qr-prototype-current-user') || '{}')
        if (product.userId === currentUser.id) {
          onScanSuccess(product)
        } else {
          console.error('Product not found in your account')
        }
      } else {
        console.error('Invalid QR code or product not found')
      }
    }

    // Stop scanning after successful scan
    if (scanner) {
      scanner.stop()
      setIsScanning(false)
    }
  }

  const startScanning = async () => {
    if (scanner && !isScanning) {
      try {
        await scanner.start()
        setIsScanning(true)
      } catch (error) {
        console.error('Failed to start camera')
      }
    }
  }

  const stopScanning = () => {
    if (scanner && isScanning) {
      scanner.stop()
      setIsScanning(false)
    }
  }

  if (!hasCamera) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-red-50 border border-red-200 rounded-lg">
        <div className="text-red-600 text-4xl mb-4">📷</div>
        <h3 className="text-lg font-medium text-red-900 mb-2">Camera Not Available</h3>
        <p className="text-red-700 text-center">Please ensure your device has a camera and camera permissions are granted.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <video
          ref={videoRef}
          className="rounded-lg border-2 border-gray-300 shadow-lg"
          style={{ width: '100%', maxWidth: '400px', height: 'auto' }}
        />
        {!isScanning && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-75 rounded-lg">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p>Camera is off</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex space-x-4">
        {!isScanning ? (
          <button
            onClick={startScanning}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Start Scanning
          </button>
        ) : (
          <button
            onClick={stopScanning}
            className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Stop Scanning
          </button>
        )}
      </div>
      
      <p className="text-sm text-gray-600 text-center">
        Position the QR code within the camera view to scan
      </p>
    </div>
  )
}
