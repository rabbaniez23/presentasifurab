'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Search, Star, ArrowLeft } from 'lucide-react';

export default function GoFoodPage() {
  const [merchants, setMerchants] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchMerchants() {
      try {
        const data = await apiFetch<any[]>('/api/v1/merchants');
        setMerchants(data);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMerchants();
  }, []);

  const filtered = merchants.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = [...new Set(merchants.map(m => m.category))];

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow">
            <ArrowLeft className="w-5 h-5 stroke-[3]" />
          </Link>
          <div>
            <h1 className="font-black text-xl uppercase">GoFood</h1>
            <p className="text-xs font-bold opacity-70">Pesan makanan favoritmu</p>
          </div>
        </div>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 stroke-[2.5] text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari restoran atau makanan..."
            className="w-full bg-white neo-border rounded-xl py-3 pl-10 pr-4 font-bold focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>

      {/* Category chips */}
      <div className="px-4 pt-3 pb-1 flex space-x-2 overflow-x-auto">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSearch(cat)}
            className="shrink-0 bg-white neo-border rounded-full px-3 py-1 text-xs font-black uppercase neo-shadow-hover"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Merchant Grid */}
      <div className="flex-1 p-4 space-y-3">
        {isLoading ? (
          [1,2,3].map(i => (
            <div key={i} className="h-28 bg-gray-200 animate-pulse rounded-xl neo-border" />
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 font-black uppercase">Restoran tidak ditemukan</div>
        ) : filtered.map(m => (
          <Link key={m.id} href={`/gofood/${m.id}`}>
            <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-center space-x-4 hover:translate-y-[-2px] transition-transform mb-2">
              <div className="w-16 h-16 bg-[var(--color-background)] neo-border rounded-xl flex items-center justify-center text-3xl shrink-0">
                {m.image}
              </div>
              <div className="flex-1">
                <p className="font-black text-base">{m.name}</p>
                <p className="text-xs font-bold text-gray-500">{m.address}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs font-black bg-[var(--color-accent)] px-2 py-0.5 neo-border rounded-full">{m.category}</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 stroke-[2.5] fill-black" />
                    <span className="text-xs font-black">{m.rating}</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
