import type { Product } from '../types/product'
import { authUtils } from './auth'

const STORAGE_KEY = 'qr-prototype-products'

export const productUtils = {
  // Get all products for current user
  getUserProducts(): Product[] {
    const currentUser = authUtils.getCurrentUser()
    if (!currentUser) return []
    
    const products = localStorage.getItem(STORAGE_KEY)
    const allProducts: Product[] = products ? JSON.parse(products) : []
    
    // Return only products belonging to current user
    return allProducts.filter(product => product.userId === currentUser.id)
  },

  // Save a new product
  saveProduct(product: Omit<Product, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'qrCode'>): Product {
    const currentUser = authUtils.getCurrentUser()
    if (!currentUser) {
      throw new Error('User not authenticated')
    }

    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      userId: currentUser.id,
      qrCode: `QR-${Date.now()}`, // Simple QR code generation
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const allProducts = this.getAllProducts()
    allProducts.push(newProduct)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProducts))
    
    return newProduct
  },

  // Get product by ID
  getProductById(id: string): Product | null {
    const products = this.getUserProducts()
    return products.find(product => product.id === id) || null
  },

  // Update product
  updateProduct(id: string, updates: Partial<Omit<Product, 'id' | 'userId' | 'createdAt' | 'qrCode'>>): Product | null {
    const allProducts = this.getAllProducts()
    const productIndex = allProducts.findIndex(product => product.id === id && product.userId === authUtils.getCurrentUser()?.id)
    
    if (productIndex === -1) return null

    const updatedProduct: Product = {
      ...allProducts[productIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    }

    allProducts[productIndex] = updatedProduct
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allProducts))
    
    return updatedProduct
  },

  // Delete product
  deleteProduct(id: string): boolean {
    const allProducts = this.getAllProducts()
    const currentUser = authUtils.getCurrentUser()
    
    const filteredProducts = allProducts.filter(product => 
      !(product.id === id && product.userId === currentUser?.id)
    )
    
    const wasDeleted = filteredProducts.length < allProducts.length
    if (wasDeleted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredProducts))
    }
    
    return wasDeleted
  },

  // Get all products (for internal use)
  getAllProducts(): Product[] {
    const products = localStorage.getItem(STORAGE_KEY)
    return products ? JSON.parse(products) : []
  }
}
