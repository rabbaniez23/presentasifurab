"use client";

import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

interface ChartsProps {
  rideRevenue: number;
  foodRevenue: number;
  completedRides: number;
  completedFood: number;
}

export default function Charts({ rideRevenue, foodRevenue, completedRides, completedFood }: ChartsProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="neo-card p-6 h-80 animate-pulse bg-gray-100 flex items-center justify-center font-bold text-lg neo-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          Loading charts...
        </div>
        <div className="neo-card p-6 h-80 animate-pulse bg-gray-100 flex items-center justify-center font-bold text-lg neo-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          Loading charts...
        </div>
      </div>
    );
  }


  // Get current day of the week
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const currentDay = dayNames[new Date().getDay()];


  // Base revenue data (scaled down to fit actual test data sizes)
  const baseRevenueData = [
    { name: 'Mon', GoRide: 4000, GoFood: 2400 },
    { name: 'Tue', GoRide: 3000, GoFood: 1398 },
    { name: 'Wed', GoRide: 2000, GoFood: 9800 },
    { name: 'Thu', GoRide: 2780, GoFood: 3908 },
    { name: 'Fri', GoRide: 1890, GoFood: 4800 },
    { name: 'Sat', GoRide: 2390, GoFood: 3800 },
    { name: 'Sun', GoRide: 3490, GoFood: 4300 },
  ];

  // Blend live Postman test data into the current day of the week
  const revenueData = baseRevenueData.map(item => {
    if (item.name === currentDay) {
      return {
        ...item,
        GoRide: item.GoRide + rideRevenue,
        GoFood: item.GoFood + foodRevenue,
      };
    }
    return item;
  });

  // Base user growth data
  const baseUserGrowthData = [
    { month: 'Jan', orders: 40 },
    { month: 'Feb', orders: 50 },
    { month: 'Mar', orders: 65 },
    { month: 'Apr', orders: 80 },
    { month: 'May', orders: 110 },
    { month: 'Jun', orders: 150 },
  ];

  // Blend live total orders into the current month (June)
  const totalLiveOrders = completedRides + completedFood;
  const userGrowthData = baseUserGrowthData.map(item => {
    if (item.month === 'Jun') {
      return {
        ...item,
        orders: item.orders + totalLiveOrders,
      };
    }
    return item;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Revenue Bar Chart */}
      <div className="neo-card p-6">
        <h3 className="text-2xl font-black mb-6">Revenue by Service (IDR)</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#000" />
              <XAxis dataKey="name" stroke="#000" tick={{fontWeight: 'bold'}} />
              <YAxis stroke="#000" tick={{fontWeight: 'bold'}} />
              <RechartsTooltip cursor={{fill: 'rgba(0,0,0,0.1)'}} contentStyle={{ border: '3px solid black', borderRadius: '0', fontWeight: 'bold', boxShadow: '4px 4px 0px 0px black' }} />
              <Legend wrapperStyle={{fontWeight: 'bold'}} />
              <Bar dataKey="GoRide" fill="var(--color-secondary)" stroke="#000" strokeWidth={3} />
              <Bar dataKey="GoFood" fill="var(--color-primary)" stroke="#000" strokeWidth={3} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Growth Area Chart */}
      <div className="neo-card p-6">
        <h3 className="text-2xl font-black mb-6">Total Completed Orders</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={userGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#000" />
              <XAxis dataKey="month" stroke="#000" tick={{fontWeight: 'bold'}} />
              <YAxis stroke="#000" tick={{fontWeight: 'bold'}} />
              <RechartsTooltip contentStyle={{ border: '3px solid black', borderRadius: '0', fontWeight: 'bold', boxShadow: '4px 4px 0px 0px black' }} />
              <Area type="monotone" dataKey="orders" name="Completed Orders" stroke="#000" strokeWidth={3} fill="var(--color-accent)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
