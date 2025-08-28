'use client'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { User, UserPlus, Flame } from 'lucide-react'

export default function AuthModal() {
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [needsDisplayName, setNeedsDisplayName] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const { login, signup } = useAuth()

  const handleUsernameSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim()) return

    setLoading(true)
    setError('')

    const result = await login(username.trim())
    
    if (result.success) {
      // User logged in successfully
      setLoading(false)
    } else if (result.needsDisplayName) {
      // Need to collect display name for new user
      setNeedsDisplayName(true)
      setLoading(false)
    } else {
      setError(result.error || 'Login failed')
      setLoading(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    if (!displayName.trim()) return

    setLoading(true)
    setError('')

    const result = await signup(username.trim(), displayName.trim())
    
    if (result.success) {
      // User created successfully
      setLoading(false)
    } else {
      setError(result.error || 'Signup failed')
      setLoading(false)
    }
  }

  const resetForm = () => {
    setUsername('')
    setDisplayName('')
    setNeedsDisplayName(false)
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-900 to-red-900 flex items-center justify-center p-4">
      {/* Animated background flames */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-orange-500 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-red-500 rounded-full opacity-30 animate-pulse delay-1000"></div>
        <div className="absolute bottom-0 left-1/2 w-40 h-40 bg-yellow-500 rounded-full opacity-10 animate-pulse delay-500"></div>
      </div>
      
      <div className="bg-black/40 backdrop-blur-sm border border-orange-500/30 rounded-2xl p-8 w-full max-w-md shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-br from-orange-400 to-red-500 p-4 rounded-full shadow-lg">
              <Flame className="w-8 h-8 text-white animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-orange-100 mb-2">
            Welcome to Bonfire
          </h1>
          <p className="text-orange-200/80">
            {needsDisplayName ? 'Choose your campfire name' : 'Enter your username to join the fire'}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {!needsDisplayName ? (
          <form onSubmit={handleUsernameSubmit} className="space-y-6">
            <div>
              <label className="block text-orange-200 text-sm font-medium mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-300 w-5 h-5" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-black/30 border border-orange-500/30 rounded-lg text-orange-100 placeholder-orange-300/50 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                  placeholder="Enter your username"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium py-3 px-4 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? 'Joining...' : 'Join the Fire'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 mb-4">
              <p className="text-orange-200 text-sm">
                Username <span className="font-medium">{username}</span> is available!
                Now choose a display name that others will see.
              </p>
            </div>

            <div>
              <label className="block text-orange-200 text-sm font-medium mb-2">
                Display Name
              </label>
              <div className="relative">
                <UserPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-300 w-5 h-5" />
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-black/30 border border-orange-500/30 rounded-lg text-orange-100 placeholder-orange-300/50 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                  placeholder="How should others see you?"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="flex-1 bg-gray-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-200 disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || !displayName.trim()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium py-3 px-4 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}