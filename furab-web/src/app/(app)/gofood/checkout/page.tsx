'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, CreditCard, Banknote } from 'lucide-react';

export default function GoFoodCheckoutPage() {
  const router = useRouter();
  const [cartData, setCartData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'GoPay' | 'Cash'>('GoPay');
  const [isOrdering, setIsOrdering] = useState(false);
  const [error, setError] = useState('');
  const DELIVERY_FEE = 10000;

  useEffect(() => {
    const stored = sessionStorage.getItem('furab_cart');
    if (stored) setCartData(JSON.parse(stored));
  }, []);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const total = (cartData?.subtotal || 0) + DELIVERY_FEE;

  const handleOrder = async () => {
    if (!cartData) return;
    setIsOrdering(true);
    setError('');
    try {
      if (paymentMethod === 'GoPay') {
        const db = getMockDB();
        if (db.wallet.balance < total) {
          setError('Saldo GoPay tidak mencukupi. Silakan Top Up terlebih dahulu.');
          setIsOrdering(false);
          return;
        }
      }
      const order = await apiFetch<any>('/api/v1/foodorders', {
        method: 'POST',
        body: JSON.stringify({
          merchant_id: cartData.merchantId,
          merchant_name: cartData.merchantName,
          items: cartData.items,
          subtotal: cartData.subtotal,
          delivery_fee: DELIVERY_FEE,
          total,
          payment_method: paymentMethod,
        }),
      });
      sessionStorage.removeItem('furab_cart');
      router.push(`/gofood/tracking?orderId=${order.id}`);
    } catch (err: any) {
      setError(err.message || 'Gagal membuat pesanan');
      setIsOrdering(false);
    }
  };

  if (!cartData) return (
    <div className="flex flex-col items-center justify-center h-full space-y-4 p-6">
      <p className="font-black uppercase text-gray-400">Keranjang kosong</p>
      <Link href="/gofood" className="bg-[var(--color-primary)] neo-border rounded-xl py-3 px-6 font-black uppercase neo-shadow">Cari Restoran</Link>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/gofood" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <h1 className="font-black text-xl uppercase">Checkout</h1>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {error && <div className="bg-red-100 neo-border border-red-500 rounded-xl p-3 text-sm font-bold text-red-700">⚠️ {error}</div>}

        {/* Merchant */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="text-xs font-black uppercase text-gray-500 mb-1">Restoran</p>
          <p className="font-black text-base">{cartData.merchantName}</p>
        </div>

        {/* Cart Items */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <p className="text-xs font-black uppercase text-gray-500">Pesanan</p>
          {cartData.items.map((item: any, i: number) => (
            <div key={i} className="flex justify-between items-center">
              <span className="font-bold text-sm">{item.quantity}x {item.name}</span>
              <span className="font-black text-sm">{formatRupiah(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="border-t-2 border-dashed border-gray-300 pt-3 space-y-1">
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Subtotal</span><span>{formatRupiah(cartData.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Ongkos Kirim</span><span>{formatRupiah(DELIVERY_FEE)}</span>
            </div>
            <div className="flex justify-between font-black text-base border-t-2 border-black pt-2 mt-1">
              <span>Total</span><span>{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500">Metode Pembayaran</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'GoPay', label: 'GoPay', icon: CreditCard, color: 'bg-[var(--color-primary)]' },
              { id: 'Cash', label: 'Tunai', icon: Banknote, color: 'bg-white' },
            ].map(pm => {
              const Icon = pm.icon;
              return (
                <button key={pm.id} onClick={() => setPaymentMethod(pm.id as any)}
                  className={`flex items-center space-x-2 p-3 neo-border rounded-xl neo-shadow transition-all ${paymentMethod === pm.id ? `${pm.color} shadow-[6px_6px_0_0_rgba(0,0,0,1)] translate-y-[-2px]` : 'bg-white'}`}
                >
                  <Icon className="w-5 h-5 stroke-[2.5]" />
                  <span className="font-black text-sm">{pm.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button onClick={handleOrder} disabled={isOrdering}
          className="w-full bg-[var(--color-accent)] hover:bg-yellow-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase">
          {isOrdering ? 'Memesan...' : `Pesan Sekarang • ${formatRupiah(total)}`}
        </button>
      </div>
    </div>
  );
}
