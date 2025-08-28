'use client'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { X, Plus, Flame } from 'lucide-react'

export default function CreateRoomModal({ onClose, onRoomCreated }) {
  const [roomName, setRoomName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!roomName.trim()) return

    setLoading(true)
    setError('')

    try {
      // Create room
      const { data: newRoom, error: roomError } = await supabase
        .from('rooms')
        .insert([
          {
            name: roomName.trim(),
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single()

      if (roomError) throw roomError

      // Add creator to room members
      const { error: memberError } = await supabase
        .from('room_members')
        .insert([
          {
            room_id: newRoom.id,
            user_id: user.id,
            created_at: new Date().toISOString()
          }
        ])

      if (memberError) throw memberError

      onRoomCreated(newRoom)
    } catch (error) {
      console.error('Error creating room:', error)
      setError(error.message || 'Failed to create room')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gradient-to-br from-amber-900 via-orange-900 to-red-900 border border-orange-500/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-400 to-red-500 p-2 rounded-lg">
              <Flame className="w-6 h-6 text-white animate-pulse" />
            </div>
            <h2 className="text-xl font-bold text-orange-100">Create New Room</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-orange-300 hover:text-orange-100 hover:bg-orange-500/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-orange-200 text-sm font-medium mb-2">
              Room Name
            </label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-4 py-3 bg-black/30 border border-orange-500/30 rounded-lg text-orange-100 placeholder-orange-300/50 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              placeholder="Enter room name"
              required
              disabled={loading}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-gray-600/50 text-orange-200 font-medium py-3 px-4 rounded-lg hover:bg-gray-600/70 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !roomName.trim()}
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium py-3 px-4 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {loading ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}