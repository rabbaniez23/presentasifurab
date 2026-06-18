'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch, getMockDB, saveMockDB } from '@/lib/api';
import { User, MessageSquare, AlertTriangle, CheckCircle, MapPin } from 'lucide-react';

const STEPS = [
  { key: 'ASSIGNED', label: 'Driver Ditemukan', desc: 'Driver dalam perjalanan menjemputmu' },
  { key: 'PICKING_UP', label: 'Picking Up', desc: 'Driver sedang menuju lokasimu' },
  { key: 'ON_THE_WAY', label: 'On the Way', desc: 'Perjalanan sedang berlangsung' },
  { key: 'ARRIVED', label: 'Sampai Tujuan', desc: 'Kamu telah tiba di tujuan' },
];

function TrackingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rideId = searchParams.get('rideId') || '';
  const [ride, setRide] = useState<any>(null);

  useEffect(() => {
    if (!rideId) return;
    const load = async () => {
      const db = getMockDB();
      const r = db.rides.find(x => x.id === rideId);
      if (r) setRide(r);
    };
    load();
    const interval = setInterval(async () => {
      try {
        const data = await apiFetch<any>(`/api/v1/rides/${rideId}`);
        setRide(data);
        if (data.status === 'COMPLETED') {
          clearInterval(interval);
          router.push(`/goride/complete?rideId=${rideId}`);
        }
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [rideId, router]);

  const simulateNext = () => {
    const db = getMockDB();
    const idx = db.rides.findIndex(r => r.id === rideId);
    if (idx === -1) return;
    const order = ['ASSIGNED', 'PICKING_UP', 'ON_THE_WAY', 'ARRIVED', 'COMPLETED'];
    const cur = order.indexOf(db.rides[idx].status);
    if (cur < order.length - 1) {
      db.rides[idx].status = order[cur + 1] as any;
      saveMockDB(db);
      setRide({ ...db.rides[idx] });
      if (db.rides[idx].status === 'COMPLETED') {
        router.push(`/goride/complete?rideId=${rideId}`);
      }
    }
  };

  const currentStepIdx = STEPS.findIndex(s => s.key === ride?.status);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-secondary)] border-b-4 border-black p-4">
        <h1 className="font-black text-xl uppercase">Tracking GoRide</h1>
        <p className="text-xs font-bold opacity-70">{ride?.pickup} → {ride?.dropoff}</p>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Map visual */}
        <div className="bg-white neo-border rounded-xl overflow-hidden neo-shadow">
          <div className="h-36 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center relative">
            <MapPin className="w-10 h-10 text-green-700 stroke-[2] animate-bounce" />
            <div className="absolute bottom-2 right-2 bg-white neo-border px-2 py-1 text-[10px] font-black uppercase rounded">
              {ride?.status?.replace(/_/g, ' ') || 'LOADING...'}
            </div>
          </div>
        </div>

        {/* Driver Info */}
        {ride?.driverName && (
          <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-[var(--color-accent)] neo-border p-2 rounded-xl">
                <User className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <p className="font-black text-sm">{ride.driverName}</p>
                <p className="text-xs font-bold text-gray-500">{ride.driverVehicle}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Link href={`/chat/room_driver_${rideId}`} className="bg-[var(--color-primary)] neo-border p-2 rounded-xl neo-shadow">
                <MessageSquare className="w-5 h-5 stroke-[2.5]" />
              </Link>
              <Link href="/emergency" className="bg-red-400 neo-border p-2 rounded-xl neo-shadow">
                <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
              </Link>
            </div>
          </div>
        )}

        {/* Status Timeline */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="font-black text-xs uppercase tracking-widest mb-4 text-gray-500">Status Perjalanan</p>
          <div className="space-y-4">
            {STEPS.map((step, idx) => {
              const done = idx <= currentStepIdx;
              const active = idx === currentStepIdx;
              return (
                <div key={step.key} className="flex items-start space-x-3">
                  <div className={`mt-1 w-5 h-5 rounded-full border-2 border-black flex items-center justify-center shrink-0 ${done ? 'bg-black' : 'bg-white'}`}>
                    {done && <CheckCircle className="w-3 h-3 text-white fill-white stroke-0" />}
                  </div>
                  <div>
                    <p className={`text-sm font-black uppercase ${done ? 'text-black' : 'text-gray-300'}`}>{step.label}</p>
                    {active && <p className="text-xs font-bold text-gray-500">{step.desc}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simulate button for demo */}
        <button
          onClick={simulateNext}
          className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-3 font-black text-sm uppercase neo-shadow neo-shadow-hover"
        >
          ⏭️ Simulasi Status Berikutnya (Demo)
        </button>
      </div>
    </div>
  );
}

export default function GoRideTrackingPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <TrackingContent />
    </Suspense>
  );
}
