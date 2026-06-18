import React from 'react';
import { TrendingUp, Users, DollarSign, ShoppingBag } from 'lucide-react';
import Charts from './charts';



const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:8080';

interface RideSummary {
  total_orders: number;
  completed: number;
  cancelled: number;
  pending: number;
  assigned: number;
}

interface PaymentSummary {
  total_payments: number;
  captured: number;
  cancelled: number;
  total_revenue: number;
}

interface UserSummary {
  active_users: number;
}

interface FoodOrder {
  id: string;
  user_id: string;
  status: string;
  total_price: number;
}

interface FoodOrderResponse {
  success: boolean;
  data: FoodOrder[];
  pagination?: {
    total: number;
  };
}

async function getRideSummary(): Promise<RideSummary | null> {
  try {
    const res = await fetch(`${GATEWAY_URL}/api/v1/rides/summary`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body.data || null;
  } catch (e) {
    return null;
  }
}

async function getPaymentSummary(): Promise<PaymentSummary | null> {
  try {
    const res = await fetch(`${GATEWAY_URL}/api/v1/payments/summary`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body.data || null;
  } catch (e) {
    return null;
  }
}

async function getFoodOrders(): Promise<FoodOrderResponse | null> {
  try {
    const res = await fetch(`${GATEWAY_URL}/api/v1/foodorders/user/usr-001`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function getActiveUsersCount(): Promise<number> {
  try {
    const res = await fetch(`${GATEWAY_URL}/api/v1/users/active-count`, {
      cache: 'no-store',
    });
    if (!res.ok) return 1;
    const body = await res.json();
    return body.data?.active_users ?? 1;
  } catch (e) {
    return 1;
  }
}

function formatRupiah(val: number | undefined | null): string {
  if (val === undefined || val === null) return '--';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
}

function formatNumber(val: number | undefined | null): string {
  if (val === undefined || val === null) return '--';
  return new Intl.NumberFormat('id-ID').format(val);
}

export default async function Dashboard() {
  const [rideSummary, paymentSummary, foodOrdersRes, activeUsersCount] = await Promise.all([
    getRideSummary(),
    getPaymentSummary(),
    getFoodOrders(),
    getActiveUsersCount(),
  ]);

  // Calculate live values
  const totalRevenue = paymentSummary?.total_revenue || 0;
  const rideOrdersCount = rideSummary?.total_orders || 0;
  const completedRides = rideSummary?.completed || 0;

  const foodOrdersCount = foodOrdersRes?.pagination?.total || (foodOrdersRes?.data?.length) || 0;
  const completedFoodOrders = foodOrdersRes?.data?.filter(o => o.status === 'COMPLETED') || [];
  const foodRevenue = completedFoodOrders.reduce((sum, o) => sum + (o.total_price || 0), 0);

  // Remaining revenue from captured payments goes to rides
  const rideRevenue = Math.max(0, totalRevenue - foodRevenue);

  const totalRevenueStr = formatRupiah(totalRevenue);
  const rideOrdersStr = formatNumber(rideOrdersCount);
  const foodOrdersStr = formatNumber(foodOrdersCount);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black mb-2 uppercase">Analytics Overview</h2>
          <p className="text-xl font-bold opacity-80">Track your Furab Super-App performance</p>
        </div>
        <div className="bg-[var(--color-secondary)] neo-border p-3 font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          June 2026
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Total Revenue" 
          value={totalRevenueStr} 
          icon={<DollarSign size={24} />} 
          color="bg-[var(--color-accent)]" 
          trend="Live" 
        />
        <KPICard 
          title="Active Users" 
          value={formatNumber(activeUsersCount)} 
          icon={<Users size={24} />} 
          color="bg-[var(--color-primary)]" 
          trend="Live" 
        />
        <KPICard 
          title="GoRide Orders" 
          value={rideOrdersStr} 
          icon={<TrendingUp size={24} />} 
          color="bg-[var(--color-secondary)]" 
          trend="Live" 
        />
        <KPICard 
          title="GoFood Orders" 
          value={foodOrdersStr} 
          icon={<ShoppingBag size={24} />} 
          color="bg-[#E5E7EB]" 
          trend="Live" 
        />
      </div>

      {/* Charts Row */}
      <Charts 
        rideRevenue={rideRevenue} 
        foodRevenue={foodRevenue} 
        completedRides={completedRides} 
        completedFood={completedFoodOrders.length} 
      />
    </div>
  );
}

// Subcomponent for KPI Card
function KPICard({ title, value, icon, color, trend }: { title: string, value: string, icon: React.ReactNode, color: string, trend: string }) {
  return (
    <div className={`neo-card p-6 ${color} flex flex-col justify-between h-40`}>
      <div className="flex justify-between items-start">
        <div className="bg-white p-2 neo-border rounded-full">
          {icon}
        </div>
        <div className="bg-white neo-border px-2 py-1 text-sm font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          {trend}
        </div>
      </div>
      <div>
        <h4 className="text-lg font-bold opacity-80">{title}</h4>
        <p className="text-3xl font-black tracking-tight">{value}</p>
      </div>
    </div>
  );
}
