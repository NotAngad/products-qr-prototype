import QRCode from 'react-qr-code'

interface PrintableQRCodeProps {
  product: {
    name: string
    description: string
    price: number
    qrCode: string
  }
}

export default function PrintableQRCode({ product }: PrintableQRCodeProps) {
  const qrData = JSON.stringify({
    type: 'product',
    id: product.qrCode,
    timestamp: new Date().toISOString()
  })

  return (
    <div className="print-container p-8 bg-white" style={{ width: '300px', minHeight: '400px' }}>
      <div className="text-center">
        {/* QR Code */}
        <div className="mb-6 flex justify-center">
          <div className="border-2 border-gray-300 p-4 bg-white">
            <QRCode
              value={qrData}
              size={180}
              level="H"
              bgColor="#FFFFFF"
              fgColor="#000000"
            />
          </div>
        </div>

        {/* Product Information */}
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-gray-900 break-words">
            {product.name}
          </h3>
          
          <p className="text-sm text-gray-600 line-clamp-3 min-h-[3rem]">
            {product.description}
          </p>
          
          <div className="text-xl font-bold text-green-600">
            ${product.price.toFixed(2)}
          </div>
          
          <div className="text-xs text-gray-500 mt-4">
            QR Code: {product.qrCode}
          </div>
          
          <div className="text-xs text-gray-400 mt-2">
            Scan to view product details
          </div>
        </div>
      </div>

      <style>{`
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
      `}</style>
    </div>
  )
}
