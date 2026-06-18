'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, ChevronDown } from 'lucide-react';

const JAKARTA_LOCATIONS = [
  'Sudirman', 'Monas', 'Blok M', 'Senayan', 'Kota Tua',
  'Kemang', 'Gandaria', 'Fatmawati', 'Kelapa Gading', 'Pluit',
  'Mangga Dua', 'Tanah Abang', 'Glodok', 'Grogol', 'Tomang',
];

export default function GoRidePage() {
  const router = useRouter();
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [error, setError] = useState('');

  const handleSearch = () => {
    if (!pickup || !dropoff) { setError('Pilih titik jemput dan tujuan terlebih dahulu.'); return; }
    if (pickup === dropoff) { setError('Titik jemput dan tujuan tidak boleh sama.'); return; }
    router.push(`/goride/confirm?pickup=${encodeURIComponent(pickup)}&dropoff=${encodeURIComponent(dropoff)}`);
  };

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-secondary)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <div>
          <h1 className="font-black text-xl uppercase">GoRide</h1>
          <p className="text-xs font-bold opacity-70">Kemana kamu hari ini?</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {error && (
          <div className="bg-red-100 neo-border border-red-500 rounded-xl p-3 text-sm font-bold text-red-700">⚠️ {error}</div>
        )}

        {/* Pickup */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase tracking-wider">Titik Jemput</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <MapPin className="w-5 h-5 text-green-600 stroke-[2.5]" />
            </div>
            <select
              value={pickup}
              onChange={e => setPickup(e.target.value)}
              className="w-full bg-white neo-border rounded-xl p-3 pl-10 pr-8 font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">-- Pilih Titik Jemput --</option>
              {JAKARTA_LOCATIONS.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 stroke-[3] pointer-events-none" />
          </div>
        </div>

        {/* Dropoff */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase tracking-wider">Tujuan</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <MapPin className="w-5 h-5 text-red-600 stroke-[2.5]" />
            </div>
            <select
              value={dropoff}
              onChange={e => setDropoff(e.target.value)}
              className="w-full bg-white neo-border rounded-xl p-3 pl-10 pr-8 font-bold appearance-none focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">-- Pilih Tujuan --</option>
              {JAKARTA_LOCATIONS.filter(l => l !== pickup).map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 stroke-[3] pointer-events-none" />
          </div>
        </div>

        {/* Quick Select Destinations */}
        <div>
          <p className="text-xs font-black uppercase tracking-wider mb-2 text-gray-500">Tujuan Populer</p>
          <div className="grid grid-cols-3 gap-2">
            {['Monas', 'Sudirman', 'Blok M', 'Senayan', 'Kemang', 'Kota Tua'].map(loc => (
              <button
                key={loc}
                onClick={() => setDropoff(loc)}
                className={`py-2 px-1 text-xs font-black uppercase neo-border rounded-xl neo-shadow-hover transition-all ${dropoff === loc ? 'bg-[var(--color-secondary)]' : 'bg-white'}`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="bg-white neo-border rounded-xl overflow-hidden neo-shadow">
          <div className="h-40 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
            <div className="text-center space-y-1">
              <MapPin className="w-8 h-8 mx-auto text-green-700 stroke-[2]" />
              <p className="text-xs font-black uppercase text-green-700">Peta Jakarta</p>
              <p className="text-[10px] font-bold text-green-600">{pickup && dropoff ? `${pickup} → ${dropoff}` : 'Pilih rute terlebih dahulu'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button
          onClick={handleSearch}
          disabled={!pickup || !dropoff}
          className="w-full bg-[var(--color-secondary)] hover:bg-green-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase tracking-wider"
        >
          Cari Harga & Pesan
        </button>
      </div>
    </div>
  );
}
