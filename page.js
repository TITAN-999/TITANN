'use client'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import AdminPanel from './components/AdminPanel'
import ResellerPanel from './components/ResellerPanel'

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function Home() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('login')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) verifyToken(token)
    else setLoading(false)
  }, [])

  const verifyToken = async (token) => {
    try {
      const res = await fetch(${apiUrl}/api/dashboard, {
        headers: { Authorization: Bearer ${token} }
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      }
    } catch {}
    setLoading(false)
  }

  const login = async (e) => {
    e.preventDefault()
    const form = new FormData(e.target)
    try {
      const res = await fetch(${apiUrl}/api/login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.get('username'), password: form.get('password') })
      })
      const data = await res.json()
      if (data.success) {
        localStorage.setItem('token', data.token)
        setUser(data.user)
        toast.success('TITAN Login Success! 🙏')
      } else toast.error(data.error)
    } catch { toast.error('Server Error') }
  }

  const register = async (e) => {
    e.preventDefault()
    const form = new FormData(e.target)
    try {
      const res = await fetch(${apiUrl}/api/register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(form))
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Reseller Account Bana! Login karo 🙏')
        setActiveTab('login')
      } else toast.error(data.error)
    } catch { toast.error('Registration fail') }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    toast.success('Logout ho gaya 🙏')
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-krishna-gradient">
      <div className="glass p-12 rounded-3xl krishna-glow text-white text-center animate-pulse">
        <div className="w-24 h-24 bg-white/20 rounded-full mx-auto mb-6"></div>
        <h1 className="text-3xl font-black">TITAN PANEL Loading...</h1>
      </div>
    </div>
  )

  return (
    <>
      {/* Header */}
      {user && (
        <header className="glass sticky top-0 z-50 backdrop-blur-xl shadow-2xl border-b-white/50">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-krishna-blue to-radha-pink rounded-2xl flex items-center justify-center">
                  <span className="text-xl font-bold text-white">🚀</span>
                </div>
                <div>
                  <h1 className="text-2xl font-black bg-gradient-to-r from-krishna-blue to-radha-pink bg-clip-text text-transparent">
                    TITAN PANEL
                  </h1>
                  <p className="text-sm opacity-75 text-white">99.99% Uptime</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 bg-black/20 px-6 py-3 rounded-2xl backdrop-blur-sm">
                <div className="text-right">
                  <p className="font-bold text-xl text-white">${user.balance?.toFixed(2) || 0}</p>
                  <p className="text-xs opacity-90">{user.role.toUpperCase()}</p>

</div>
                <button onClick={logout} className="bg-red-500 hover:bg-red-600 px-6 py-2 rounded-xl font-bold text-white transition-all">
                  Logout 🙏
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      <main className="min-h-screen pb-12">
        {!user ? (
          /* RADHA KRISHNA LOGIN/REGISTER */
          <div className="min-h-screen flex items-center justify-center p-4 pt-24">
            <div className="grid lg:grid-cols-2 gap-12 max-w-6xl w-full">
              
              {/* Left - Login */}
              <div className={activeTab === 'login' ? 'order-1' : 'order-2 lg:order-1'}>
                <div className="glass p-12 rounded-3xl krishna-glow max-w-md mx-auto">
                  <div className="text-center mb-10">
                    <h2 className="text-4xl font-black bg-gradient-to-r from-krishna-blue to-radha-pink bg-clip-text text-transparent mb-3">
                      🙏 Login
                    </h2>
                    <p className="opacity-75 text-white">Admin/Password: admin/admin123</p>
                  </div>
                  <form onSubmit={login} className="space-y-6">
                    <div>
                      <input 
                        name="username" required 
                        placeholder="👤 Username"
                        className="w-full p-5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl text-lg placeholder-white/70 focus:outline-none focus:ring-4 focus:ring-krishna-blue/50 transition-all"
                      />
                    </div>
                    <div>
                      <input 
                        name="password" type="password" required
                        placeholder="🔒 Password"
                        className="w-full p-5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl text-lg placeholder-white/70 focus:outline-none focus:ring-4 focus:ring-radha-pink/50"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="w-full bg-gradient-to-r from-krishna-blue to-radha-pink text-white font-black py-5 px-8 rounded-2xl text-xl krishna-glow hover:scale-105 transition-all shadow-2xl"
                    >
                      🚀 TITAN Login
                    </button>
                  </form>
                </div>
              </div>

              {/* Right - Register */}
              <div className={activeTab === 'register' ? 'order-1 lg:order-2' : 'order-2 lg:order-2'}>
                <div className="glass p-12 rounded-3xl radha-glow max-w-md mx-auto">
                  <div className="text-center mb-10">
                    <h2 className="text-4xl font-black bg-gradient-to-r from-radha-pink to-krishna-blue bg-clip-text text-transparent mb-3">
                      🙏 Register Reseller
                    </h2>
                    <p className="opacity-75 text-white">Admin se Referral Code lo</p>
                  </div>
                  <form onSubmit={register} className="space-y-6">
                    <input name="username" required placeholder="👤 Username" className="w-full p-5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl" />
                    <input name="email" type="email" required placeholder="📧 Email" className="w-full p-5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl" />
                    <input name="password" type="password" required placeholder="🔒 Password" className="w-full p-5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl" />
                    <input name="referralCode" required placeholder="🔥 TITAN Referral Code" className="w-full p-5 bg-gradient-to-r from-yellow-200/50 to-orange-200/50 border-2 border-yellow-300 rounded-2xl font-mono uppercase" />

<button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-black py-5 px-8 rounded-2xl text-xl radha-glow hover:scale-105 shadow-2xl">
                      Reseller Account Banaye 🙏
                    </button>
                  </form>
                </div>
              </div>

              {/* Tab Switch */}
              <div className="col-span-full flex justify-center mt-12 lg:-mt-12">
                <div className="glass px-8 py-4 rounded-2xl flex space-x-4">
                  <button 
                    onClick={() => setActiveTab('login')}
                    className={px-8 py-4 rounded-xl font-black transition-all text-lg ${activeTab === 'login' ? 'bg-krishna-blue text-white krishna-glow shadow-2xl' : 'text-white/80 hover:text-white'}}
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => setActiveTab('register')}
                    className={px-8 py-4 rounded-xl font-black transition-all text-lg ${activeTab === 'register' ? 'bg-radha-pink text-white radha-glow shadow-2xl' : 'text-white/80 hover:text-white'}}
                  >
                    Register
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* DASHBOARD - Same AdminPanel.jsx + ResellerPanel.jsx copy karo from previous */
          <div className="max-w-6xl mx-auto px-6 py-12">
            {/* Dashboard content - AdminPanel or ResellerPanel */}
            {user.role === 'admin' ? <AdminPanel apiUrl={apiUrl} /> : <ResellerPanel apiUrl={apiUrl} />}
          </div>
        )}
      </main>
    </>
  )
}