'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is stored in localStorage
    const storedUser = localStorage.getItem('bonfire_user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (username) => {
    try {
      // Check if username exists
      const { data: existingUser, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username.toLowerCase())
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (existingUser) {
        // User exists, log them in
        setUser(existingUser)
        localStorage.setItem('bonfire_user', JSON.stringify(existingUser))
        return { success: true, user: existingUser }
      } else {
        // User doesn't exist, need display name
        return { success: false, needsDisplayName: true }
      }
    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: error.message }
    }
  }

  const signup = async (username, displayName) => {
    try {
      // Check if username exists
      const { data: existingUsername } = await supabase
        .from('users')
        .select('id')
        .eq('username', username.toLowerCase())
        .single()

      if (existingUsername) {
        return { success: false, error: 'Username already exists' }
      }

      // Check if display name exists
      const { data: existingDisplayName } = await supabase
        .from('users')
        .select('id')
        .eq('display_name', displayName)
        .single()

      if (existingDisplayName) {
        return { success: false, error: 'Display name already exists' }
      }

      // Create new user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert([
          {
            username: username.toLowerCase(),
            display_name: displayName,
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single()

      if (error) throw error

      setUser(newUser)
      localStorage.setItem('bonfire_user', JSON.stringify(newUser))
      return { success: true, user: newUser }
    } catch (error) {
      console.error('Signup error:', error)
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('bonfire_user')
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}