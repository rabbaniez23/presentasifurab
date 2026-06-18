'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, CheckCircle } from 'lucide-react';

const PRESETS = [50000, 100000, 200000, 500000];

export default function TopUpPage() {
  const router = useRouter();
  const [amount, setAmount] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [newBalance, setNewBalance] = useState(0);
  const [error, setError] = useState('');

  const selectedAmount = amount || Number(custom.replace(/\D/g, '')) || 0;

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const handleTopUp = async () => {
    if (selectedAmount < 10000) { setError('Minimal top up Rp 10.000'); return; }
    setIsLoading(true); setError('');
    try {
      await apiFetch('/api/v1/wallets/credit', {
        method: 'POST',
        body: JSON.stringify({ amount: selectedAmount, description: 'Top Up GoPay' }),
      });
      const db = getMockDB();
      setNewBalance(db.wallet.balance);
      setDone(true);
    } catch (e: any) {
      setError(e.message || 'Gagal top up');
    } finally { setIsLoading(false); }
  };

  if (done) return (
    <div className="flex flex-col items-center justify-center h-full space-y-6 p-6">
      <div className="bg-[var(--color-secondary)] neo-border p-6 rounded-2xl neo-shadow text-center space-y-3 w-full">
        <CheckCircle className="w-14 h-14 mx-auto stroke-[1.5]" />
        <h2 className="text-xl font-black uppercase">Top Up Berhasil!</h2>
        <p className="text-2xl font-black">+{formatRupiah(selectedAmount)}</p>
        <p className="text-sm font-bold text-gray-600">Saldo baru: {formatRupiah(newBalance)}</p>
      </div>
      <Link href="/gopay" className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-4 text-center font-black uppercase neo-shadow">Kembali ke GoPay</Link>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/gopay" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <h1 className="font-black text-xl uppercase">Top Up GoPay</h1>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {error && <div className="bg-red-100 neo-border border-red-500 rounded-xl p-3 text-sm font-bold text-red-700">⚠️ {error}</div>}

        <p className="text-xs font-black uppercase tracking-wider text-gray-500">Pilih Nominal</p>
        <div className="grid grid-cols-2 gap-3">
          {PRESETS.map(p => (
            <button key={p} onClick={() => { setAmount(p); setCustom(''); }}
              className={`py-4 neo-border rounded-xl font-black text-sm neo-shadow neo-shadow-hover transition-all ${amount === p ? 'bg-[var(--color-accent)] translate-y-[-2px] shadow-[6px_6px_0_0_rgba(0,0,0,1)]' : 'bg-white'}`}>
              {formatRupiah(p)}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500">Atau Masukkan Nominal Lain</p>
          <div className="bg-white neo-border rounded-xl flex items-center overflow-hidden">
            <span className="pl-4 font-black text-gray-500">Rp</span>
            <input
              type="number"
              min="10000"
              placeholder="Masukkan nominal..."
              value={custom}
              onChange={e => { setCustom(e.target.value); setAmount(null); }}
              className="flex-1 p-3 font-bold focus:outline-none bg-transparent"
            />
          </div>
        </div>

        {selectedAmount > 0 && (
          <div className="bg-white neo-border rounded-xl p-3 neo-shadow">
            <div className="flex justify-between text-sm font-bold">
              <span>Nominal Top Up</span>
              <span className="font-black">{formatRupiah(selectedAmount)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button onClick={handleTopUp} disabled={isLoading || selectedAmount < 10000}
          className="w-full bg-[var(--color-secondary)] hover:bg-green-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase">
          {isLoading ? 'Memproses...' : selectedAmount > 0 ? `Top Up ${formatRupiah(selectedAmount)}` : 'Pilih Nominal'}
        </button>
      </div>
    </div>
  );
}
