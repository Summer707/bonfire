'use client'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { X, Users, Search } from 'lucide-react'

export default function JoinRoomModal({ onClose, onRoomJoined }) {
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
      // Find room by name
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('name', roomName.trim())
        .single()

      if (roomError) {
        if (roomError.code === 'PGRST116') {
          setError('Room not found')
        } else {
          throw roomError
        }
        return
      }

      // Check if user is already a member
      const { data: existingMember } = await supabase
        .from('room_members')
        .select('id')
        .eq('room_id', room.id)
        .eq('user_id', user.id)
        .single()

      if (existingMember) {
        setError('You are already a member of this room')
        return
      }

      // Add user to room
      const { error: memberError } = await supabase
        .from('room_members')
        .insert([
          {
            room_id: room.id,
            user_id: user.id,
            created_at: new Date().toISOString()
          }
        ])

      if (memberError) throw memberError

      onRoomJoined(room)
    } catch (error) {
      console.error('Error joining room:', error)
      setError(error.message || 'Failed to join room')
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
              <Users className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-orange-100">Join Room</h2>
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
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-300 w-5 h-5" />
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-black/30 border border-orange-500/30 rounded-lg text-orange-100 placeholder-orange-300/50 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                placeholder="Enter exact room name"
                required
                disabled={loading}
              />
            </div>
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
              <Users className="w-4 h-4" />
              {loading ? 'Joining...' : 'Join Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}