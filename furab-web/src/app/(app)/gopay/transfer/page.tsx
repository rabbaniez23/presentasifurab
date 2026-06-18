'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, CheckCircle, User } from 'lucide-react';

export default function TransferPage() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [newBalance, setNewBalance] = useState(0);
  const [error, setError] = useState('');

  const numAmount = Number(amount.replace(/\D/g, '')) || 0;
  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const handleTransfer = async () => {
    if (!recipient) { setError('Masukkan nomor tujuan.'); return; }
    if (numAmount < 1000) { setError('Minimal transfer Rp 1.000'); return; }
    const db = getMockDB();
    if (db.wallet.balance < numAmount) { setError('Saldo GoPay tidak mencukupi.'); return; }
    setIsLoading(true); setError('');
    try {
      await apiFetch('/api/v1/wallets/debit', {
        method: 'POST',
        body: JSON.stringify({ amount: numAmount, description: `Transfer ke ${recipient}` + (note ? ` • ${note}` : '') }),
      });
      const updated = getMockDB();
      setNewBalance(updated.wallet.balance);
      setDone(true);
    } catch (e: any) { setError(e.message || 'Gagal transfer'); }
    finally { setIsLoading(false); }
  };

  if (done) return (
    <div className="flex flex-col items-center justify-center h-full space-y-6 p-6">
      <div className="bg-[var(--color-secondary)] neo-border p-6 rounded-2xl neo-shadow text-center space-y-2 w-full">
        <CheckCircle className="w-14 h-14 mx-auto stroke-[1.5]" />
        <h2 className="text-xl font-black uppercase">Transfer Berhasil!</h2>
        <p className="text-2xl font-black">-{formatRupiah(numAmount)}</p>
        <p className="text-sm font-bold text-gray-600">ke {recipient}</p>
        <p className="text-xs font-bold text-gray-500">Saldo baru: {formatRupiah(newBalance)}</p>
      </div>
      <Link href="/gopay" className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-4 text-center font-black uppercase neo-shadow">Kembali ke GoPay</Link>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/gopay" className="bg-white neo-border p-2 rounded-xl neo-shadow"><ArrowLeft className="w-5 h-5 stroke-[3]" /></Link>
        <h1 className="font-black text-xl uppercase">Transfer GoPay</h1>
      </div>
      <div className="flex-1 p-4 space-y-4">
        {error && <div className="bg-red-100 neo-border border-red-500 rounded-xl p-3 text-sm font-bold text-red-700">⚠️ {error}</div>}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Nomor/Email Tujuan</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 stroke-[2.5]" />
            <input value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="+62 / email@..." className="w-full bg-white neo-border rounded-xl p-3 pl-10 font-bold focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Nominal</label>
          <div className="bg-white neo-border rounded-xl flex items-center overflow-hidden">
            <span className="pl-4 font-black text-gray-500">Rp</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" className="flex-1 p-3 font-bold focus:outline-none bg-transparent text-xl" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-wider">Catatan (opsional)</label>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder="Untuk keperluan apa?" className="w-full bg-white neo-border rounded-xl p-3 font-bold focus:outline-none focus:ring-2 focus:ring-black" />
        </div>
        {numAmount > 0 && (
          <div className="bg-white neo-border rounded-xl p-3 neo-shadow space-y-1">
            <div className="flex justify-between text-sm font-bold"><span>Jumlah Transfer</span><span>{formatRupiah(numAmount)}</span></div>
            <div className="flex justify-between text-xs font-bold text-gray-500"><span>Biaya Admin</span><span>Gratis</span></div>
          </div>
        )}
      </div>
      <div className="p-4 bg-white border-t-4 border-black">
        <button onClick={handleTransfer} disabled={isLoading || !recipient || numAmount < 1000} className="w-full bg-[var(--color-primary)] hover:bg-pink-400 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase">
          {isLoading ? 'Memproses...' : 'Konfirmasi Transfer'}
        </button>
      </div>
    </div>
  );
}
