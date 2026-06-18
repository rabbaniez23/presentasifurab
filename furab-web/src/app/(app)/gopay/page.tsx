'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB } from '@/lib/api';
import { ArrowLeft, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';

export default function GoPay() {
  const [db, setDb] = useState<any>(null);

  useEffect(() => { setDb(getMockDB()); }, []);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4">
        <div className="flex items-center space-x-3 mb-4">
          <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow">
            <ArrowLeft className="w-5 h-5 stroke-[3]" />
          </Link>
          <div>
            <h1 className="font-black text-xl uppercase">GoPay</h1>
            <p className="text-xs font-bold opacity-70">Dompet digitalmu</p>
          </div>
        </div>
        {/* Balance */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="text-xs font-black uppercase text-gray-500">Saldo GoPay</p>
          <p className="text-3xl font-black mt-1">{db ? formatRupiah(db.wallet.balance) : '---'}</p>
          <div className="flex space-x-2 mt-3">
            {[
              { label: 'Top Up', href: '/gopay/topup', color: 'bg-[var(--color-secondary)]' },
              { label: 'Transfer', href: '/gopay/transfer', color: 'bg-[var(--color-primary)]' },
              { label: 'Riwayat', href: '/gopay/history', color: 'bg-white' },
            ].map(a => (
              <Link key={a.label} href={a.href} className={`flex-1 ${a.color} neo-border rounded-xl py-2 text-center text-xs font-black uppercase neo-shadow neo-shadow-hover`}>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="flex-1 p-4 space-y-3">
        <div className="flex justify-between items-center">
          <p className="font-black text-xs uppercase tracking-widest text-gray-500">Transaksi Terbaru</p>
          <Link href="/gopay/history" className="text-xs font-black uppercase underline">Lihat semua</Link>
        </div>

        {!db || db.wallet.history.length === 0 ? (
          <div className="bg-white neo-border rounded-xl p-6 text-center neo-shadow">
            <CreditCard className="w-10 h-10 mx-auto text-gray-300 stroke-[1.5] mb-2" />
            <p className="font-black uppercase text-gray-400 text-sm">Belum ada transaksi</p>
          </div>
        ) : (
          db.wallet.history.slice(0, 6).map((tx: any) => (
            <div key={tx.id} className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-xl neo-border ${tx.type === 'credit' ? 'bg-[var(--color-secondary)]' : 'bg-red-100'}`}>
                  {tx.type === 'credit' ? <TrendingUp className="w-4 h-4 stroke-[2.5]" /> : <TrendingDown className="w-4 h-4 stroke-[2.5]" />}
                </div>
                <div>
                  <p className="font-black text-sm">{tx.description}</p>
                  <p className="text-[10px] font-bold text-gray-400">{tx.date}</p>
                </div>
              </div>
              <span className={`font-black text-sm ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                {tx.type === 'credit' ? '+' : '-'}{formatRupiah(tx.amount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
