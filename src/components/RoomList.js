'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { MessageCircle, Users, Plus, LogOut, Flame } from 'lucide-react'
import CreateRoomModal from './CreateRoomModal'
import JoinRoomModal from './JoinRoomModal'

export default function RoomList({ onRoomSelect }) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const { user, logout } = useAuth()

  useEffect(() => {
    fetchUserRooms()
  }, [user])

  const fetchUserRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select(`
          room_id,
          rooms (
            id,
            name,
            created_at
          )
        `)
        .eq('user_id', user.id)

      if (error) throw error

      const roomsData = data.map(item => item.rooms)
      setRooms(roomsData)
    } catch (error) {
      console.error('Error fetching rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRoomCreated = (newRoom) => {
    setRooms(prev => [...prev, newRoom])
    setShowCreateModal(false)
  }

  const handleRoomJoined = (room) => {
    setRooms(prev => [...prev, room])
    setShowJoinModal(false)
  }

  if (loading) {
    return (
      <div className="h-full bg-gradient-to-b from-amber-900 to-orange-900 flex items-center justify-center">
        <div className="text-orange-200">Loading your rooms...</div>
      </div>
    )
  }

  return (
    <>
      <div className="h-full bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 flex flex-col">
        {/* Header */}
        <div className="bg-black/20 border-b border-orange-500/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-400 to-red-500 p-2 rounded-lg">
                <Flame className="w-6 h-6 text-white animate-pulse" />
              </div>
              <div>
                <h2 className="font-bold text-orange-100">Bonfire</h2>
                <p className="text-sm text-orange-200/80">Welcome, {user.display_name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 text-orange-300 hover:text-orange-100 hover:bg-orange-500/20 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Room Actions */}
        <div className="p-4 space-y-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 text-white p-3 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Create Room
          </button>
          <button
            onClick={() => setShowJoinModal(true)}
            className="w-full flex items-center gap-3 bg-orange-500/20 border border-orange-500/30 text-orange-100 p-3 rounded-lg hover:bg-orange-500/30 transition-colors"
          >
            <Users className="w-5 h-5" />
            Join Room
          </button>
        </div>

        {/* Rooms List */}
        <div className="flex-1 overflow-y-auto px-4">
          <h3 className="text-orange-200 font-medium mb-3 px-1">Your Rooms</h3>
          {rooms.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-orange-300/50 mx-auto mb-3" />
              <p className="text-orange-200/70">No rooms yet</p>
              <p className="text-sm text-orange-300/50">Create or join a room to start chatting</p>
            </div>
          ) : (
            <div className="space-y-2 pb-4">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => onRoomSelect(room)}
                  className="w-full text-left bg-black/20 border border-orange-500/20 rounded-lg p-3 hover:bg-black/30 hover:border-orange-500/40 transition-all duration-200 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-orange-100 truncate">{room.name}</h4>
                      <p className="text-sm text-orange-200/60">
                        Created {new Date(room.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateRoomModal
          onClose={() => setShowCreateModal(false)}
          onRoomCreated={handleRoomCreated}
        />
      )}

      {showJoinModal && (
        <JoinRoomModal
          onClose={() => setShowJoinModal(false)}
          onRoomJoined={handleRoomJoined}
        />
      )}
    </>
  )
}