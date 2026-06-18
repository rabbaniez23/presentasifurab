'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMockDB } from '@/lib/api';
import { ArrowLeft, Star, Plus, Minus, ShoppingCart } from 'lucide-react';

export default function MerchantDetailPage({ params }: { params: { merchantId: string } }) {
  const router = useRouter();
  const [merchant, setMerchant] = useState<any>(null);
  const [cart, setCart] = useState<Record<string, number>>({});

  useEffect(() => {
    const db = getMockDB();
    const m = db.merchants.find(x => x.id === params.merchantId);
    setMerchant(m || null);
  }, [params.merchantId]);

  const addToCart = (menuId: string) => setCart(c => ({ ...c, [menuId]: (c[menuId] || 0) + 1 }));
  const removeFromCart = (menuId: string) => setCart(c => {
    const nc = { ...c };
    if (nc[menuId] > 1) nc[menuId]--;
    else delete nc[menuId];
    return nc;
  });

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = merchant?.menu?.reduce((sum: number, item: any) => sum + (cart[item.id] || 0) * item.price, 0) || 0;

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const goCheckout = () => {
    const cartItems = merchant.menu
      .filter((item: any) => cart[item.id])
      .map((item: any) => ({ id: item.id, name: item.name, price: item.price, quantity: cart[item.id] }));
    sessionStorage.setItem('furab_cart', JSON.stringify({
      merchantId: merchant.id,
      merchantName: merchant.name,
      items: cartItems,
      subtotal: totalPrice,
    }));
    router.push('/gofood/checkout');
  };

  if (!merchant) return <div className="flex items-center justify-center h-full"><p className="font-black uppercase">Restoran tidak ditemukan</p></div>;

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Link href="/gofood" className="bg-white neo-border p-2 rounded-xl neo-shadow">
            <ArrowLeft className="w-5 h-5 stroke-[3]" />
          </Link>
          <div className="text-4xl">{merchant.image}</div>
          <div>
            <h1 className="font-black text-lg uppercase leading-tight">{merchant.name}</h1>
            <div className="flex items-center space-x-1 mt-0.5">
              <Star className="w-3 h-3 fill-black stroke-[2]" />
              <span className="text-xs font-black">{merchant.rating}</span>
              <span className="text-xs font-bold opacity-60">• {merchant.address}</span>
            </div>
          </div>
        </div>
        <span className="bg-white neo-border px-3 py-1 text-xs font-black uppercase rounded-full">{merchant.category}</span>
      </div>

      {/* Menu List */}
      <div className="flex-1 p-4 space-y-3">
        <p className="font-black text-xs uppercase tracking-widest text-gray-500">Menu</p>
        {merchant.menu.map((item: any) => (
          <div key={item.id} className="bg-white neo-border rounded-xl p-4 neo-shadow flex justify-between items-center">
            <div className="flex-1">
              <p className="font-black text-sm">{item.name}</p>
              <p className="text-xs font-semibold text-gray-500 mt-0.5">{item.description}</p>
              <p className="font-black text-sm mt-1">{formatRupiah(item.price)}</p>
            </div>
            <div className="flex items-center space-x-2 shrink-0 ml-3">
              {cart[item.id] > 0 ? (
                <>
                  <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 bg-red-100 neo-border rounded-lg flex items-center justify-center">
                    <Minus className="w-4 h-4 stroke-[3]" />
                  </button>
                  <span className="font-black text-base w-5 text-center">{cart[item.id]}</span>
                </>
              ) : null}
              <button onClick={() => addToCart(item.id)} className="w-8 h-8 bg-[var(--color-secondary)] neo-border rounded-lg flex items-center justify-center neo-shadow-hover">
                <Plus className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary Bar */}
      {totalItems > 0 && (
        <div className="p-4 bg-white border-t-4 border-black">
          <button
            onClick={goCheckout}
            className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-4 font-black uppercase neo-shadow neo-shadow-hover flex items-center justify-between px-4"
          >
            <div className="bg-black text-white text-xs font-black px-2 py-1 rounded-full">{totalItems}</div>
            <span className="text-base">Lihat Keranjang</span>
            <span className="text-sm">{formatRupiah(totalPrice)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
