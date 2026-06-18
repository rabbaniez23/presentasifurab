'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { ArrowLeft, Tag, Copy, Check } from 'lucide-react';

const COLORS = ['bg-[var(--color-primary)]', 'bg-[var(--color-secondary)]', 'bg-[var(--color-accent)]'];

export default function PromoPage() {
  const [promos, setPromos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<any[]>('/api/v1/promos').then(data => { setPromos(data); setIsLoading(false); }).catch(() => setIsLoading(false));
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow"><ArrowLeft className="w-5 h-5 stroke-[3]" /></Link>
        <div>
          <h1 className="font-black text-xl uppercase">Promo</h1>
          <p className="text-xs font-bold opacity-70">Hemat lebih banyak hari ini</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {isLoading ? (
          [1,2,3].map(i => <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl neo-border" />)
        ) : promos.map((promo, idx) => (
          <div key={promo.id} className={`${COLORS[idx % COLORS.length]} neo-border rounded-xl p-4 neo-shadow relative overflow-hidden`}>
            {/* Decorative circles */}
            <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/20" />
            <div className="absolute -right-2 top-8 w-10 h-10 rounded-full bg-white/10" />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center space-x-2 mb-2">
                <div className="bg-white neo-border p-1.5 rounded-lg">
                  <Tag className="w-4 h-4 stroke-[2.5]" />
                </div>
                <span className="font-black text-xs uppercase bg-white neo-border px-2 py-0.5 rounded-full">{promo.discount}</span>
              </div>
            </div>

            <h3 className="font-black text-base uppercase leading-tight">{promo.title}</h3>
            <p className="text-xs font-bold opacity-80 mt-1">{promo.description}</p>
            <p className="text-[10px] font-bold opacity-60 mt-0.5">Berlaku hingga {promo.expiry}</p>

            <div className="mt-3 flex items-center space-x-2">
              <div className="flex-1 bg-white/80 neo-border rounded-lg px-3 py-1.5">
                <p className="font-black text-sm tracking-widest">{promo.code}</p>
              </div>
              <button onClick={() => handleCopy(promo.code)} className="bg-black text-white neo-border rounded-lg px-3 py-1.5 flex items-center space-x-1">
                {copied === promo.code ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Copy className="w-4 h-4 stroke-[2.5]" />}
                <span className="text-xs font-black">{copied === promo.code ? 'Copied!' : 'Salin'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
