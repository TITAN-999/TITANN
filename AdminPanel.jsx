'use client'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'

export default function AdminPanel({ apiUrl, refresh }) {
  const [resellers, setResellers] = useState([])
  const [codes, setCodes] = useState([])
  const [loading, setLoading] = useState(false)
  const [codeQuantity, setCodeQuantity] = useState(10)
  const [rechargeId, setRechargeId] = useState('')
  const [rechargeAmount, setRechargeAmount] = useState('')

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const loadData = async () => {
    try {
      const res = await fetch(${apiUrl}/api/admin/resellers, {
        headers: { Authorization: Bearer ${token} }
      })
      const data = await res.json()
      setResellers(data.resellers)
      
      const dashRes = await fetch(${apiUrl}/api/dashboard, {
        headers: { Authorization: Bearer ${token} }
      })
      const dashData = await dashRes.json()
      setCodes(dashData.referralCodes)
    } catch {}
  }

  useEffect(() => {
    loadData()
  }, [])

  const generateCodes = async () => {
    setLoading(true)
    try {
      const res = await fetch(${apiUrl}/api/admin/generate-referral-codes, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: Bearer ${token}
        },
        body: JSON.stringify({ quantity: parseInt(codeQuantity) })
      })
      const data = await res.json()
      if (data.success) {
        toast.success(Generated ${data.codes.length} TITAN Codes! 🔥)
        loadData()
      }
    } catch {
      toast.error('Failed to generate codes')
    }
    setLoading(false)
  }

  const rechargeReseller = async () => {
    setLoading(true)
    try {
      const res = await fetch(${apiUrl}/api/admin/recharge-reseller, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: Bearer ${token}
        },
        body: JSON.stringify({ resellerId: rechargeId, amount: parseFloat(rechargeAmount) })
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.message)
        refresh()
        loadData()
      }
    } catch {
      toast.error('Recharge failed')
    }
    setLoading(false)
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Referral Codes Tab */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/50 titan-shadow">
        <h2 className="text-3xl font-black mb-8 text-center bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          🎫 Generate Referral Codes
        </h2>
        <div className="space-y-6">
          <div>
            <label className="block text-lg font-bold mb-4">Generate Codes</label>
            <div className="flex gap-4">
              <input 
                type="number" 
                value={codeQuantity}
                onChange={(e) => setCodeQuantity(e.target.value)}
                className="flex-1 p-4 border-2 border-gray-200 rounded-2xl text-lg"
                min="1" max="100"
              />
              <button
                onClick={generateCodes}
                disabled={loading}
                className="titan-gradient text-white font-black py-4 px-8 rounded-2xl titan-shadow hover:scale-105 whitespace-nowrap"
              >
                Generate {codeQuantity}
              </button>
            </div>
          </div>
          
          <div className="h-64 overflow-y-auto bg-gray-50 p-4 rounded-2xl">
            <h3 className="font-bold mb-4">Active Codes ({codes.filter(c => !c.used).length})</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {codes.filter(c => !c.used).map((code, i) => (

<div key={i} className="bg-white p-4 rounded-xl border shadow-sm text-sm">
                  <code className="font-mono block text-titan-600 font-bold">{code.code}</code>
                  <span className="text-xs opacity-75">Unused</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Resellers Tab */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/50 titan-shadow">
        <h2 className="text-3xl font-black mb-8 text-center bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          💰 Recharge Resellers
        </h2>
        
        {/* Recharge Form */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <select 
              value={rechargeId}
              onChange={(e) => setRechargeId(e.target.value)}
              className="p-4 border-2 border-gray-200 rounded-2xl md:col-span-2"
            >
              <option value="">Select Reseller...</option>
              {resellers.map(r => (
                <option key={r._id} value={r._id}>{r.username} (${r.balance})</option>
              ))}
            </select>
            <input 
              type="number"
              value={rechargeAmount}
              onChange={(e) => setRechargeAmount(e.target.value)}
              placeholder="Amount"
              className="p-4 border-2 border-gray-200 rounded-2xl"
              step="0.01"
            />
          </div>
          <button
            onClick={rechargeReseller}
            disabled={loading  !rechargeId  !rechargeAmount}
            className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black py-4 px-8 rounded-2xl titan-shadow hover:scale-105 disabled:opacity-50"
          >
            💸 Recharge Selected
          </button>
        </div>

        {/* Resellers List */}
        <div className="space-y-3">
          <h3 className="font-bold text-lg">All Resellers ({resellers.length})</h3>
          <div className="max-h-96 overflow-y-auto">
            {resellers.map((reseller) => (
              <div key={reseller._id} className="flex items-center justify-between p-4 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all">
                <div>
                  <p className="font-bold text-lg">{reseller.username}</p>
                  <p className="text-sm opacity-75">{reseller.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-2xl text-titan-600">${reseller.balance?.toFixed(2)}</p>
                  <p className="text-xs opacity-75">{reseller.referrals?.length || 0} referrals</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}