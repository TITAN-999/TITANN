'use client'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

export default function ResellerPanel({ apiUrl, refresh }) {
  const [loading, setLoading] = useState(false)
  const [keyType, setKeyType] = useState('premium')
  const [quantity, setQuantity] = useState(1)
  const [generatedKeys, setGeneratedKeys] = useState([])

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const generateKeys = async () => {
    setLoading(true)
    try {
      const res = await fetch(${apiUrl}/api/reseller/generate-keys, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: Bearer ${token}
        },
        body: JSON.stringify({ type: keyType, quantity: parseInt(quantity) })
      })
      
      const data = await res.json()
      if (data.success) {
        setGeneratedKeys(data.keys)
        toast.success(Generated ${data.keys.length} ${keyType.toUpperCase()} Keys! 💎)
        refresh()
      } else {
        toast.error(data.error)
      }
    } catch {
      toast.error('Key generation failed')
    }
    setLoading(false)
  }

  const copyKeys = () => {
    const text = generatedKeys.join('\n')
    navigator.clipboard.writeText(text)
    toast.success('Keys copied to clipboard! 📋')
  }

  const getPrice = () => keyType === 'lifetime' ? 15 : 8
  const totalCost = parseInt(quantity) * getPrice()

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        {/* Key Generator */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/50 titan-shadow">
          <h2 className="text-3xl font-black mb-8 text-center bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            🔑 Generate Keys
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-lg font-bold mb-4">Key Type</label>
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={() => setKeyType('premium')}
                  className={p-6 rounded-2xl border-4 font-black text-xl transition-all ${
                    keyType === 'premium' 
                      ? 'border-titan-500 bg-gradient-to-br from-titan-500 text-white titan-shadow' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                  }}
                >
                  💎 Premium<br />
                  <span className="text-2xl">$8/key</span>
                </button>
                <button
                  onClick={() => setKeyType('lifetime')}
                  className={p-6 rounded-2xl border-4 font-black text-xl transition-all ${
                    keyType === 'lifetime' 
                      ? 'border-purple-500 bg-gradient-to-br from-purple-500 text-white titan-shadow' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                  }}
                >
                  👑 Lifetime<br />
                  <span className="text-2xl">$15/key</span>
                </button>
              </div>
            </div>

            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-lg font-bold mb-2">Quantity</label>
                <input 
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1" max="50"
                  className="w-full p-4 border-2 border-gray-200 rounded-2xl text-2xl text-center"
                />
              </div>
              <div className="text-center">
                <p className="text-3xl font-black text-gray-700 mb-2">${totalCost}</p>
                <p className="text-sm opacity-75">Total Cost</p>
              </div>
            </div>

<button
              onClick={generateKeys}
              disabled={loading || totalCost === 0}
              className="w-full titan-gradient text-white font-black py-6 px-8 rounded-2xl text-xl titan-shadow hover:scale-105 disabled:opacity-50"
            >
              {loading ? 'Generating...' : Generate ${quantity} ${keyType.toUpperCase()} Keys}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-8 border border-emerald-200 titan-shadow">
          <h3 className="text-2xl font-bold mb-6 text-emerald-800 text-center">📊 Reseller Stats</h3>
          <div className="space-y-6">
            <div className="text-center p-6 bg-white/50 rounded-2xl">
              <p className="text-4xl font-black text-emerald-600">${totalCost}</p>
              <p className="opacity-75">Next Order Cost</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 bg-white rounded-xl">
                <p className="text-2xl font-bold text-blue-600">{getPrice()}</p>
                <p className="text-sm opacity-75">Per Key</p>
              </div>
              <div className="p-4 bg-white rounded-xl">
                <p className="text-2xl font-bold text-purple-600">{quantity}</p>
                <p className="text-sm opacity-75">Quantity</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generated Keys */}
      {generatedKeys.length > 0 && (
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 border border-white/50 titan-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-black bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              ✨ Fresh Keys Generated ({generatedKeys.length})
            </h3>
            <div className="flex gap-3">
              <button
                onClick={copyKeys}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold transition-all"
              >
                📋 Copy All
              </button>
              <button
                onClick={() => setGeneratedKeys([])}
                className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-bold transition-all"
              >
                Clear
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
            {generatedKeys.map((key, i) => (
              <div key={i} className="group bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-2xl border shadow-sm hover:shadow-xl transition-all cursor-pointer hover:scale-105">
                <code className="block font-mono text-2xl font-black text-gray-800 break-all mb-2 group-hover:text-titan-600">
                  {key}
                </code>
                <div className="flex items-center justify-between text-sm opacity-75">
                  <span>{keyType.toUpperCase()}</span>
                  <span>Ready to Sell</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}