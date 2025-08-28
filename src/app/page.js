'use client'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import AuthModal from '@/components/AuthModal'
import RoomList from '@/components/RoomList'
import ChatRoom from '@/components/ChatRoom'
import { MessageCircle } from 'lucide-react'

export default function Home() {
  const [selectedRoom, setSelectedRoom] = useState(null)
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-amber-900 via-orange-900 to-red-900 flex items-center justify-center">
        <div className="text-orange-200">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <AuthModal />
  }

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div className="w-80 border-r border-orange-500/30">
        <RoomList onRoomSelect={setSelectedRoom} />
      </div>
      
      {/* Main Content */}
      <div className="flex-1">
        {selectedRoom ? (
          <ChatRoom 
            room={selectedRoom} 
            onBack={() => setSelectedRoom(null)} 
          />
        ) : (
          <div className="h-full bg-gradient-to-br from-amber-900 via-orange-900 to-red-900 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-orange-100 mb-2">
                Welcome to Bonfire
              </h2>
              <p className="text-orange-200/80">
                Select a room to start chatting around the campfire
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}