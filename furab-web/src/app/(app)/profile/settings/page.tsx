'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { ArrowLeft, User, Mail, Phone, CheckCircle } from 'lucide-react';

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) { setName(user.name || ''); setEmail(user.email || ''); setPhone(user.phone || ''); }
  }, [user]);

  const handleSave = async () => {
    if (!name.trim()) { setError('Nama tidak boleh kosong.'); return; }
    setIsSaving(true); setError('');
    try {
      await apiFetch(`/api/v1/users/${user?.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, email, phone }),
      });
      // Update localStorage user data
      const stored = localStorage.getItem('furab_user');
      if (stored) {
        const u = JSON.parse(stored);
        localStorage.setItem('furab_user', JSON.stringify({ ...u, name, email, phone }));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      setError(e.message || 'Gagal menyimpan perubahan');
    } finally { setIsSaving(false); }
  };

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/profile" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <div>
          <h1 className="font-black text-xl uppercase">Edit Akun</h1>
          <p className="text-xs font-bold opacity-70">Perbarui informasi profil kamu</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {saved && (
          <div className="bg-[var(--color-secondary)] neo-border rounded-xl p-3 flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 stroke-[2.5]" />
            <p className="font-black text-sm uppercase">Perubahan berhasil disimpan!</p>
          </div>
        )}
        {error && (
          <div className="bg-red-100 neo-border border-red-500 rounded-xl p-3 text-sm font-bold text-red-700">⚠️ {error}</div>
        )}

        {/* Avatar */}
        <div className="flex justify-center py-2">
          <div className="w-24 h-24 bg-[var(--color-accent)] neo-border rounded-2xl neo-shadow flex items-center justify-center text-4xl font-black">
            {name[0]?.toUpperCase() || 'U'}
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Nama Lengkap</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 stroke-[2.5]" />
            <input value={name} onChange={e => setName(e.target.value)}
              className="w-full bg-white neo-border rounded-xl p-3 pl-10 font-bold focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 stroke-[2.5]" />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-white neo-border rounded-xl p-3 pl-10 font-bold focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Nomor HP</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 stroke-[2.5]" />
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
              className="w-full bg-white neo-border rounded-xl p-3 pl-10 font-bold focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
        </div>

        <div className="bg-white neo-border rounded-xl p-3 neo-shadow text-xs font-bold text-gray-500 space-y-1">
          <p>📧 Notifikasi email akan dikirim ke alamat yang baru setelah disimpan.</p>
          <p>🔒 Data pribadimu dilindungi dan tidak dibagikan ke pihak ketiga.</p>
        </div>
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button onClick={handleSave} disabled={isSaving}
          className="w-full bg-[var(--color-accent)] hover:bg-yellow-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase">
          {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </div>
  );
}
