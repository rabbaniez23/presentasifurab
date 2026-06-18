'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB } from '@/lib/api';
import { ArrowLeft, Bike, Utensils, Star, MapPin, User } from 'lucide-react';

export default function ActivityDetailPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null);
  const [orderType, setOrderType] = useState<'ride' | 'food' | null>(null);

  useEffect(() => {
    const db = getMockDB();
    const ride = db.rides.find(r => r.id === params.id);
    if (ride) { setOrder(ride); setOrderType('ride'); return; }
    const food = db.foodorders.find(f => f.id === params.id);
    if (food) { setOrder(food); setOrderType('food'); }
  }, [params.id]);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  if (!order) return (
    <div className="flex items-center justify-center h-full">
      <p className="font-black uppercase text-gray-400">Order tidak ditemukan</p>
    </div>
  );

  const rideTimeline = ['PENDING', 'ASSIGNED', 'PICKING_UP', 'ON_THE_WAY', 'ARRIVED', 'COMPLETED'];
  const foodTimeline = ['CONFIRMED', 'PREPARING', 'ON_DELIVERY', 'ARRIVED', 'COMPLETED'];
  const timeline = orderType === 'ride' ? rideTimeline : foodTimeline;
  const currentIdx = timeline.indexOf(order.status);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-white border-b-4 border-black p-4 flex items-center space-x-3 sticky top-0 z-10">
        <Link href="/activity" className="bg-[var(--color-background)] neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <h1 className="font-black text-lg uppercase tracking-tight">Detail Aktivitas</h1>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Order Card */}
        <div className={`neo-border rounded-xl p-4 neo-shadow ${orderType === 'ride' ? 'bg-[var(--color-secondary)]' : 'bg-[var(--color-primary)]'}`}>
          <div className="flex items-center space-x-3">
            <div className="bg-white neo-border p-2 rounded-xl">
              {orderType === 'ride' ? <Bike className="w-6 h-6 stroke-[2.5]" /> : <Utensils className="w-6 h-6 stroke-[2.5]" />}
            </div>
            <div>
              <p className="font-black text-sm uppercase">{orderType === 'ride' ? 'GoRide' : 'GoFood'}</p>
              <p className="text-xs font-bold opacity-75">{order.createdAt}</p>
            </div>
          </div>
        </div>

        {/* Route / Order Info */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          {orderType === 'ride' ? (
            <>
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-green-600 stroke-[2.5] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-400">Pickup</p>
                  <p className="font-black text-sm">{order.pickup}</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-red-600 stroke-[2.5] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black uppercase text-gray-400">Dropoff</p>
                  <p className="font-black text-sm">{order.dropoff}</p>
                </div>
              </div>
              {order.driverName && (
                <div className="flex items-center space-x-3 pt-2 border-t-2 border-black">
                  <div className="bg-[var(--color-accent)] neo-border p-2 rounded-xl">
                    <User className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400">Driver</p>
                    <p className="font-black text-sm">{order.driverName}</p>
                    <p className="text-xs font-bold text-gray-500">{order.driverVehicle}</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="font-black text-base">{order.merchantName}</p>
              {order.items?.map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm font-bold">
                  <span>{item.quantity}x {item.name}</span>
                  <span>{formatRupiah(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t-2 border-black pt-2 space-y-1">
                <div className="flex justify-between text-xs font-bold text-gray-500">
                  <span>Subtotal</span><span>{formatRupiah(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-gray-500">
                  <span>Delivery Fee</span><span>{formatRupiah(order.deliveryFee)}</span>
                </div>
              </div>
            </>
          )}

          <div className="border-t-2 border-black pt-3 flex justify-between items-center">
            <span className="font-black uppercase text-xs">Total Bayar</span>
            <span className="font-black text-lg">{formatRupiah(order.price || order.total || 0)}</span>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="font-black text-xs uppercase tracking-widest mb-3 text-gray-500">Status Perjalanan</p>
          <div className="space-y-2">
            {timeline.map((status, idx) => (
              <div key={status} className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full border-2 border-black shrink-0 ${idx <= currentIdx ? 'bg-black' : 'bg-white'}`} />
                <p className={`text-xs font-black uppercase ${idx <= currentIdx ? 'text-black' : 'text-gray-300'}`}>{status.replace(/_/g, ' ')}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Driver Rating (if completed) */}
        {order.status === 'COMPLETED' && (
          <div className="bg-[var(--color-accent)] neo-border rounded-xl p-4 neo-shadow">
            <p className="font-black text-xs uppercase mb-2">Rating Diberikan</p>
            <div className="flex space-x-1">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className={`w-5 h-5 stroke-[2.5] ${s <= (order.driverRating || order.merchantRating || 5) ? 'fill-black' : ''}`} />
              ))}
            </div>
            {(order.driverReview || order.merchantRating) && (
              <p className="text-xs font-bold mt-2 italic">"{order.driverReview}"</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
