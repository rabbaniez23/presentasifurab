'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB } from '@/lib/api';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const db = getMockDB();
    setHistory(db.wallet.history);
    setBalance(db.wallet.balance);
  }, []);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const totalIn = history.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const totalOut = history.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/gopay" className="bg-white neo-border p-2 rounded-xl neo-shadow"><ArrowLeft className="w-5 h-5 stroke-[3]" /></Link>
        <h1 className="font-black text-xl uppercase">Riwayat Transaksi</h1>
      </div>

      {/* Summary */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <div className="bg-[var(--color-secondary)] neo-border rounded-xl p-3 neo-shadow">
          <div className="flex items-center space-x-2 mb-1">
            <TrendingUp className="w-4 h-4 stroke-[2.5]" />
            <p className="text-xs font-black uppercase">Pemasukan</p>
          </div>
          <p className="font-black text-sm">{formatRupiah(totalIn)}</p>
        </div>
        <div className="bg-red-100 neo-border rounded-xl p-3 neo-shadow">
          <div className="flex items-center space-x-2 mb-1">
            <TrendingDown className="w-4 h-4 stroke-[2.5]" />
            <p className="text-xs font-black uppercase">Pengeluaran</p>
          </div>
          <p className="font-black text-sm">{formatRupiah(totalOut)}</p>
        </div>
      </div>

      <div className="flex-1 px-4 pb-4 space-y-2">
        <p className="font-black text-xs uppercase tracking-widest text-gray-500 mb-2">Semua Transaksi</p>
        {history.length === 0 ? (
          <div className="text-center py-12 text-gray-400 font-black uppercase">Belum ada transaksi</div>
        ) : (
          history.map(tx => (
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
