'use client'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Send, Users, MessageCircle } from 'lucide-react'

export default function ChatRoom({ room, onBack }) {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [members, setMembers] = useState([])
  const messagesEndRef = useRef(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchMessages()
    fetchMembers()
    
    // Start polling for new messages every second
    const interval = setInterval(fetchMessages, 1000)
    
    return () => clearInterval(interval)
  }, [room.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          id,
          text,
          created_at,
          users (
            id,
            display_name
          )
        `)
        .eq('room_id', room.id)
        .order('created_at', { ascending: true })

      if (error) throw error
      setMessages(data)
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select(`
          users (
            id,
            display_name
          )
        `)
        .eq('room_id', room.id)

      if (error) throw error
      setMembers(data.map(item => item.users))
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending) return

    setSending(true)
    
    try {
      const { error } = await supabase
        .from('messages')
        .insert([
          {
            room_id: room.id,
            user_id: user.id,
            text: newMessage.trim(),
            created_at: new Date().toISOString()
          }
        ])

      if (error) throw error

      setNewMessage('')
      // Messages will be updated by the polling interval
    } catch (error) {
      console.error('Error sending message:', error)
    } finally {
      setSending(false)
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString()
    }
  }

  const groupMessagesByDate = (messages) => {
    const groups = {}
    messages.forEach(message => {
      const date = new Date(message.created_at).toDateString()
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(message)
    })
    return groups
  }

  if (loading) {
    return (
      <div className="h-full bg-gradient-to-b from-amber-900 to-orange-900 flex items-center justify-center">
        <div className="text-orange-200">Loading messages...</div>
      </div>
    )
  }

  const messageGroups = groupMessagesByDate(messages)

  return (
    <div className="h-full bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 flex flex-col">
      {/* Header */}
      <div className="bg-black/20 border-b border-orange-500/30 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 text-orange-300 hover:text-orange-100 hover:bg-orange-500/20 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-orange-100">{room.name}</h2>
              <p className="text-sm text-orange-200/80 flex items-center gap-1">
                <Users className="w-3 h-3" />
                {members.length} member{members.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Object.keys(messageGroups).length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-orange-300/50 mx-auto mb-3" />
            <p className="text-orange-200/70">No messages yet</p>
            <p className="text-sm text-orange-300/50">Start the conversation!</p>
          </div>
        ) : (
          Object.entries(messageGroups).map(([date, dateMessages]) => (
            <div key={date}>
              {/* Date separator */}
              <div className="flex items-center justify-center mb-4">
                <div className="bg-black/30 px-3 py-1 rounded-full">
                  <span className="text-sm text-orange-200/80">
                    {formatDate(dateMessages[0].created_at)}
                  </span>
                </div>
              </div>
              
              {/* Messages for this date */}
              <div className="space-y-3">
                {dateMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.users.id === user.id ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                        message.users.id === user.id
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                          : 'bg-black/30 text-orange-100 border border-orange-500/20'
                      }`}
                    >
                      {message.users.id !== user.id && (
                        <p className="text-xs text-orange-200/80 mb-1 font-medium">
                          {message.users.display_name}
                        </p>
                      )}
                      <p className="break-words">{message.text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          message.users.id === user.id
                            ? 'text-orange-100/70'
                            : 'text-orange-200/60'
                        }`}
                      >
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-black/20 border-t border-orange-500/30 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 px-4 py-3 bg-black/30 border border-orange-500/30 rounded-lg text-orange-100 placeholder-orange-300/50 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
            placeholder="Type your message..."
            disabled={sending}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-3 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}