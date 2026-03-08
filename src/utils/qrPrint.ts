import QRCode from 'qrcode'

export async function generateQRDataURL(data: string): Promise<string> {
  try {
    const qrData = JSON.stringify({
      type: 'product',
      id: data,
      timestamp: new Date().toISOString()
    })
    
    const dataURL = await QRCode.toDataURL(qrData, {
      width: 180,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'H'
    })
    
    return dataURL
  } catch (error) {
    console.error('Error generating QR code:', error)
    throw error
  }
}
