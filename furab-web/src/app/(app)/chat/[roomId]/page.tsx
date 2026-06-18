'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, Send } from 'lucide-react';

export default function ChatRoomPage({ params }: { params: { roomId: string } }) {
  const { roomId } = params;
  const [messages, setMessages] = useState<any[]>([]);
  const [participantName, setParticipantName] = useState('Driver');
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadMessages = () => {
    const db = getMockDB();
    const room = db.chats.find(c => c.roomId === roomId);
    if (room) {
      setMessages([...room.messages]);
      setParticipantName(room.participantName);
    }
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim()) return;
    setIsSending(true);
    try {
      await apiFetch('/api/v1/chats/send', {
        method: 'POST',
        body: JSON.stringify({ room_id: roomId, text: text.trim() }),
      });
      setText('');
      loadMessages();
    } finally { setIsSending(false); }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-white border-b-4 border-black p-4 flex items-center space-x-3 shrink-0">
        <Link href="/chat" className="bg-[var(--color-background)] neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <div className="bg-[var(--color-secondary)] neo-border w-9 h-9 rounded-full flex items-center justify-center font-black">
          {participantName[0]}
        </div>
        <div>
          <p className="font-black text-sm">{participantName}</p>
          <p className="text-[10px] font-bold text-green-600 uppercase">● Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-xs font-bold text-gray-400 uppercase">Belum ada pesan. Kirim pesan pertamamu!</p>
          </div>
        ) : messages.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] neo-border rounded-xl px-4 py-2 neo-shadow ${isUser ? 'bg-[var(--color-accent)] rounded-br-none' : 'bg-white rounded-bl-none'}`}>
                <p className="text-sm font-bold">{msg.text}</p>
                <p className="text-[10px] font-bold text-gray-500 mt-1">{msg.timestamp}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t-4 border-black flex items-center space-x-2 shrink-0">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ketik pesan..."
          className="flex-1 bg-[var(--color-background)] neo-border rounded-xl px-4 py-3 font-bold focus:outline-none focus:ring-2 focus:ring-black"
          disabled={isSending}
        />
        <button
          onClick={handleSend}
          disabled={isSending || !text.trim()}
          className="bg-[var(--color-secondary)] neo-border p-3 rounded-xl neo-shadow disabled:bg-gray-200 neo-shadow-hover"
        >
          <Send className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
