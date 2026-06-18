'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, AlertTriangle, Phone, Shield } from 'lucide-react';

const EMERGENCY_CONTACTS = [
  { name: 'Polisi', number: '110', color: 'bg-blue-200' },
  { name: 'Ambulans', number: '118', color: 'bg-red-200' },
  { name: 'Pemadam Kebakaran', number: '113', color: 'bg-orange-200' },
  { name: 'Furab Support', number: '150', color: 'bg-[var(--color-secondary)]' },
];

export default function EmergencyPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const handleSOS = async () => {
    if (!confirm) { setConfirm(true); return; }
    setLoading(true);
    try {
      await apiFetch('/api/v1/emergencys', {
        method: 'POST',
        body: JSON.stringify({ user_id: 'usr_current', latitude: -6.2088, longitude: 106.8456, message: 'SOS dari pengguna Furab' }),
      });
      setSent(true);
    } finally { setLoading(false); setConfirm(false); }
  };

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-red-400 border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <div>
          <h1 className="font-black text-xl uppercase">Emergency SOS</h1>
          <p className="text-xs font-bold opacity-70">Tekan tombol SOS jika dalam bahaya</p>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col items-center justify-between">
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 w-full">
          {sent ? (
            <div className="bg-[var(--color-secondary)] neo-border rounded-2xl p-6 neo-shadow text-center space-y-3 w-full">
              <Shield className="w-16 h-16 mx-auto stroke-[1.5]" />
              <h2 className="text-xl font-black uppercase">Sinyal SOS Terkirim!</h2>
              <p className="text-sm font-bold text-gray-700">Tim darurat sedang dihubungi. Tetap tenang dan tunggu bantuan.</p>
            </div>
          ) : (
            <>
              {/* SOS Button */}
              <div className="relative flex items-center justify-center">
                <div className="absolute w-52 h-52 rounded-full bg-red-200/60 animate-ping" />
                <div className="absolute w-44 h-44 rounded-full bg-red-300/50" />
                <button
                  onClick={handleSOS}
                  disabled={loading}
                  className="relative w-36 h-36 rounded-full bg-red-500 border-4 border-black neo-shadow flex flex-col items-center justify-center space-y-1 hover:bg-red-600 active:scale-95 transition-all disabled:opacity-70"
                >
                  <AlertTriangle className="w-10 h-10 stroke-[2] text-white" />
                  <span className="text-white font-black text-lg uppercase">SOS</span>
                </button>
              </div>

              {confirm ? (
                <div className="bg-red-100 neo-border rounded-xl p-4 neo-shadow text-center w-full space-y-3">
                  <p className="font-black uppercase text-red-700">Konfirmasi kirim sinyal darurat?</p>
                  <div className="flex space-x-2">
                    <button onClick={() => setConfirm(false)} className="flex-1 bg-white neo-border rounded-xl py-2 font-black uppercase text-sm">Batal</button>
                    <button onClick={handleSOS} disabled={loading} className="flex-1 bg-red-500 text-white neo-border rounded-xl py-2 font-black uppercase text-sm">
                      {loading ? 'Mengirim...' : 'Ya, Kirim!'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-gray-500 text-center">Tekan tombol untuk mengirim lokasi kamu ke layanan darurat dan tim Furab</p>
              )}
            </>
          )}
        </div>

        {/* Emergency Contacts */}
        <div className="w-full space-y-3 mt-6">
          <p className="font-black text-xs uppercase tracking-widest text-gray-500">Nomor Darurat</p>
          <div className="grid grid-cols-2 gap-2">
            {EMERGENCY_CONTACTS.map(c => (
              <a key={c.name} href={`tel:${c.number}`}
                className={`${c.color} neo-border rounded-xl p-3 neo-shadow flex items-center space-x-2 hover:translate-y-[-1px] transition-transform`}>
                <Phone className="w-4 h-4 stroke-[2.5] shrink-0" />
                <div>
                  <p className="font-black text-xs uppercase">{c.name}</p>
                  <p className="font-black text-sm">{c.number}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
