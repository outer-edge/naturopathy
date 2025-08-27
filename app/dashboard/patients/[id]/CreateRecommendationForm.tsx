'use client'

import { useState, useEffect } from 'react'

interface Product {
  id: string
  name: string
  brand: string
  form: string
  strength: string
  notes?: string
}

interface RecommendationItem {
  productId: string
  dosage: string
  frequency: string
  instructions?: string
}

interface CreateRecommendationFormProps {
  patientId: string
}

export default function CreateRecommendationForm({ patientId }: CreateRecommendationFormProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [items, setItems] = useState<RecommendationItem[]>([])
  const [notes, setNotes] = useState('')
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Load products on component mount
  useEffect(() => {
    fetchProducts()
  }, [])

  // Filter products based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProducts(products)
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setFilteredProducts(filtered)
    }
  }, [searchQuery, products])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()
      if (response.ok) {
        setProducts(data.products)
        setFilteredProducts(data.products)
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  }

  const addItem = () => {
    setItems([...items, {
      productId: '',
      dosage: '',
      frequency: '',
      instructions: '',
    }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof RecommendationItem, value: string) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (items.length === 0) {
      setMessage({ type: 'error', text: 'Please add at least one product' })
      return
    }

    if (items.some(item => !item.productId || !item.dosage || !item.frequency)) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' })
      return
    }

    setCreating(true)
    setMessage(null)

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientId,
          notes,
          items,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setMessage({ type: 'success', text: 'Recommendation created successfully!' })
        setItems([])
        setNotes('')
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to create recommendation' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to create recommendation. Please try again.' })
    } finally {
      setCreating(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Notes */}
      <div>
        <label htmlFor="notes" className="label">
          General Notes (Optional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input min-h-[100px]"
          placeholder="Add any general notes or instructions for the patient..."
        />
      </div>

      {/* Product Search */}
      <div>
        <label htmlFor="product-search" className="label">
          Search Products
        </label>
        <input
          id="product-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input"
          placeholder="Search by product name or brand..."
        />
      </div>

      {/* Recommendation Items */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <label className="label mb-0">Products & Dosage</label>
          <button
            type="button"
            onClick={addItem}
            className="btn btn-secondary text-sm"
          >
            Add Product
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-gray-600 text-center py-4">
            No products added yet. Click "Add Product" to get started.
          </p>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Product {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <label className="label">Product</label>
                  <select
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    className="input"
                    required
                  >
                    <option value="">Select a product...</option>
                    {filteredProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.brand} ({product.strength})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Dosage</label>
                    <input
                      type="text"
                      value={item.dosage}
                      onChange={(e) => updateItem(index, 'dosage', e.target.value)}
                      className="input"
                      placeholder="e.g., 1 capsule"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Frequency</label>
                    <input
                      type="text"
                      value={item.frequency}
                      onChange={(e) => updateItem(index, 'frequency', e.target.value)}
                      className="input"
                      placeholder="e.g., twice daily"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Instructions (Optional)</label>
                  <input
                    type="text"
                    value={item.instructions || ''}
                    onChange={(e) => updateItem(index, 'instructions', e.target.value)}
                    className="input"
                    placeholder="e.g., Take with food"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {message && (
        <div className={`p-3 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <button
        type="submit"
        disabled={creating || items.length === 0}
        className="btn btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {creating ? 'Creating...' : 'Create Recommendation'}
      </button>
    </form>
  )
}