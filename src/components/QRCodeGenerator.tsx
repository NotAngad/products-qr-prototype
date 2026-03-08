import { useEffect, useState } from 'react'
import QRCode from 'react-qr-code'

interface QRCodeGeneratorProps {
  value: string
  size?: number
  className?: string
}

export default function QRCodeGenerator({ value, size = 256, className = '' }: QRCodeGeneratorProps) {
  const [qrValue, setQrValue] = useState('')

  useEffect(() => {
    // Create a more meaningful QR code value with product info
    const qrData = JSON.stringify({
      type: 'product',
      id: value,
      timestamp: new Date().toISOString()
    })
    setQrValue(qrData)
  }, [value])

  if (!qrValue) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 ${className}`}>
      <QRCode
        value={qrValue}
        size={size - 32} // Account for padding
        level="H"
        bgColor="#FFFFFF"
        fgColor="#000000"
      />
    </div>
  )
}
