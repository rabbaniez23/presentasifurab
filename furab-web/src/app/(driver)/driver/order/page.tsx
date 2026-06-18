'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { ArrowLeft, MapPin, Bike, User, Phone, MessageSquare, CheckCircle, Navigation } from 'lucide-react';

function DriverOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rideId = searchParams.get('rideId') || '';
  const [ride, setRide] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!rideId) return;
    const fetchRide = async () => {
      try {
        // Fetch ride details from Mock DB
        const db = getMockDB();
        const r = db.rides.find(x => x.id === rideId);
        if (r) {
          setRide(r);
        }
      } catch (err) {
        console.error('Failed to load ride details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRide();
    // Poll for any changes
    const interval = setInterval(fetchRide, 3000);
    return () => clearInterval(interval);
  }, [rideId]);

  const updateStatus = async (endpoint: string) => {
    setUpdating(true);
    try {
      await apiFetch(`/api/v1/rides/${rideId}/${endpoint}`, {
        method: 'PUT',
      });
      // Reread ride status
      const db = getMockDB();
      const r = db.rides.find(x => x.id === rideId);
      if (r) {
        setRide(r);
      }
    } catch (err) {
      console.error('Failed to update ride status:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleComplete = async () => {
    await updateStatus('complete');
    alert('Order telah selesai! Selamat atas perjalanan yang sukses.');
    router.push('/driver');
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center bg-[var(--color-background)] p-6">
        <p className="font-black uppercase tracking-wider animate-pulse">Memuat Detail Order...</p>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="flex flex-col min-h-full items-center justify-center bg-[var(--color-background)] p-6 space-y-4">
        <p className="font-black uppercase text-red-500">Order Tidak Ditemukan</p>
        <Link href="/driver" className="bg-white neo-border px-4 py-2 rounded-xl font-black uppercase text-xs neo-shadow">
          Kembali ke Home
        </Link>
      </div>
    );
  }

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  // Status mapping
  const statusLabels: Record<string, string> = {
    PENDING: 'Menunggu Driver',
    ASSIGNED: 'Driver Diterima',
    PICKING_UP: 'Menuju Penjemputan',
    ON_THE_WAY: 'Mengantar Penumpang',
    COMPLETED: 'Selesai',
    CANCELLED: 'Dibatalkan',
  };

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4">
        <div className="flex items-center space-x-3">
          <Link href="/driver" className="bg-white neo-border p-2 rounded-xl neo-shadow">
            <ArrowLeft className="w-5 h-5 stroke-[3]" />
          </Link>
          <div>
            <h1 className="font-black text-xl uppercase">Proses Orderan</h1>
            <p className="text-xs font-bold opacity-70">Order ID: {ride.id}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Progress Stepper Card */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <p className="font-black text-xs uppercase tracking-widest text-gray-500">Status Perjalanan</p>
          <div className="flex items-center justify-between relative px-2">
            {/* Background line */}
            <div className="absolute left-6 right-6 top-4 h-1 bg-gray-200 -z-0"></div>
            
            {/* Step 1: Assigned */}
            <div className="flex flex-col items-center z-10">
              <div className={`w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-black text-xs ${
                ride.status !== 'PENDING' ? 'bg-black text-white' : 'bg-white text-black'
              }`}>
                1
              </div>
              <span className="text-[9px] font-black uppercase mt-1">Diterima</span>
            </div>

            {/* Step 2: Picking Up */}
            <div className="flex flex-col items-center z-10">
              <div className={`w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-black text-xs ${
                ['PICKING_UP', 'ON_THE_WAY', 'COMPLETED'].includes(ride.status) ? 'bg-black text-white' : 'bg-white text-black'
              }`}>
                2
              </div>
              <span className="text-[9px] font-black uppercase mt-1">Jemput</span>
            </div>

            {/* Step 3: On The Way */}
            <div className="flex flex-col items-center z-10">
              <div className={`w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-black text-xs ${
                ['ON_THE_WAY', 'COMPLETED'].includes(ride.status) ? 'bg-black text-white' : 'bg-white text-black'
              }`}>
                3
              </div>
              <span className="text-[9px] font-black uppercase mt-1">Antar</span>
            </div>

            {/* Step 4: Completed */}
            <div className="flex flex-col items-center z-10">
              <div className={`w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-black text-xs ${
                ride.status === 'COMPLETED' ? 'bg-black text-white' : 'bg-white text-black'
              }`}>
                4
              </div>
              <span className="text-[9px] font-black uppercase mt-1">Selesai</span>
            </div>
          </div>

          <div className="border-t-2 border-dashed border-gray-200 pt-3 flex justify-between items-center text-xs font-bold">
            <span className="text-gray-500 uppercase">Status Sekarang:</span>
            <span className="bg-[var(--color-primary)] px-2 py-0.5 rounded border border-black font-black uppercase">
              {statusLabels[ride.status] || ride.status}
            </span>
          </div>
        </div>

        {/* Route Details Card */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <div className="flex items-center space-x-2 border-b-2 border-black pb-2">
            <Bike className="w-5 h-5 stroke-[2.5]" />
            <h2 className="font-black text-sm uppercase">Detail Rute & Tarif</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-green-100 border border-green-500 flex items-center justify-center shrink-0 mt-0.5 text-xs font-black">A</div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Lokasi Penjemputan</p>
                <p className="font-black text-sm">{ride.pickup}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 rounded-full bg-red-100 border border-red-500 flex items-center justify-center shrink-0 mt-0.5 text-xs font-black">B</div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Lokasi Tujuan</p>
                <p className="font-black text-sm">{ride.dropoff}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Metode Pembayaran</p>
                <p className="font-black text-xs uppercase bg-gray-100 border border-black px-1.5 py-0.5 rounded inline-block mt-0.5">
                  {ride.paymentMethod || 'GoPay'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-500 uppercase">Tarif</p>
                <p className="font-black text-lg text-black">{formatRupiah(ride.price)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Passenger Info Card */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 border-2 border-black flex items-center justify-center font-black">
                <User className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase">Penumpang</p>
                <p className="font-black text-sm">Pelanggan Furab</p>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <a href="tel:08123456789" className="w-9 h-9 rounded-lg border-2 border-black bg-white flex items-center justify-center neo-shadow">
                <Phone className="w-4 h-4 stroke-[2.5]" />
              </a>
              <Link href={`/chat/room_driver_${ride.id}`} className="w-9 h-9 rounded-lg border-2 border-black bg-[var(--color-primary)] flex items-center justify-center neo-shadow">
                <MessageSquare className="w-4 h-4 stroke-[2.5]" />
              </Link>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <p className="font-black text-xs uppercase tracking-widest text-gray-500">Update Progres</p>
          
          {ride.status === 'PENDING' && (
            <button
              onClick={() => updateStatus('assign')}
              disabled={updating}
              className="w-full bg-[var(--color-secondary)] neo-border rounded-xl py-3 font-black uppercase text-sm neo-shadow neo-shadow-hover flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-5 h-5 stroke-[2.5]" />
              <span>Terima Orderan</span>
            </button>
          )}

          {ride.status === 'ASSIGNED' && (
            <button
              onClick={() => updateStatus('picking-up')}
              disabled={updating}
              className="w-full bg-[var(--color-primary)] neo-border rounded-xl py-3 font-black uppercase text-sm neo-shadow neo-shadow-hover flex items-center justify-center space-x-2"
            >
              <Navigation className="w-5 h-5 stroke-[2.5]" />
              <span>Mulai Menuju Penjemputan</span>
            </button>
          )}

          {ride.status === 'PICKING_UP' && (
            <button
              onClick={() => updateStatus('on-the-way')}
              disabled={updating}
              className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-3 font-black uppercase text-sm neo-shadow neo-shadow-hover flex items-center justify-center space-x-2"
            >
              <Bike className="w-5 h-5 stroke-[2.5]" />
              <span>Penumpang Naik, Mulai Perjalanan</span>
            </button>
          )}

          {ride.status === 'ON_THE_WAY' && (
            <button
              onClick={handleComplete}
              disabled={updating}
              className="w-full bg-green-400 neo-border rounded-xl py-3 font-black uppercase text-sm neo-shadow neo-shadow-hover flex items-center justify-center space-x-2"
            >
              <CheckCircle className="w-5 h-5 stroke-[2.5]" />
              <span>Tiba di Tujuan & Selesaikan</span>
            </button>
          )}

          {ride.status === 'COMPLETED' && (
            <div className="bg-green-100 border-2 border-green-500 rounded-xl p-4 text-center">
              <p className="font-black text-green-700 uppercase">Order Selesai</p>
              <p className="text-xs font-bold text-green-600 mt-1">Anda telah mengantarkan penumpang dengan selamat.</p>
              <Link href="/driver" className="mt-3 inline-block bg-white neo-border px-4 py-2 rounded-xl font-black uppercase text-xs neo-shadow">
                Kembali ke Dashboard
              </Link>
            </div>
          )}

          {ride.status === 'CANCELLED' && (
            <div className="bg-red-100 border-2 border-red-500 rounded-xl p-4 text-center">
              <p className="font-black text-red-700 uppercase">Order Dibatalkan</p>
              <p className="text-xs font-bold text-red-600 mt-1">Orderan ini telah dibatalkan oleh penumpang atau sistem.</p>
              <Link href="/driver" className="mt-3 inline-block bg-white neo-border px-4 py-2 rounded-xl font-black uppercase text-xs neo-shadow">
                Kembali ke Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DriverOrderPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <DriverOrderContent />
    </Suspense>
  );
}
