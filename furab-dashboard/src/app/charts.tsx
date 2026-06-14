"use client";

import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const revenueData = [
  { name: 'Mon', GoRide: 4000, GoFood: 2400 },
  { name: 'Tue', GoRide: 3000, GoFood: 1398 },
  { name: 'Wed', GoRide: 2000, GoFood: 9800 },
  { name: 'Thu', GoRide: 2780, GoFood: 3908 },
  { name: 'Fri', GoRide: 1890, GoFood: 4800 },
  { name: 'Sat', GoRide: 2390, GoFood: 3800 },
  { name: 'Sun', GoRide: 3490, GoFood: 4300 },
];

const userGrowthData = [
  { month: 'Jan', users: 4000 },
  { month: 'Feb', users: 5000 },
  { month: 'Mar', users: 6500 },
  { month: 'Apr', users: 8000 },
  { month: 'May', users: 11000 },
  { month: 'Jun', users: 15000 },
];

export default function Charts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Revenue Bar Chart */}
      <div className="neo-card p-6">
        <h3 className="text-2xl font-black mb-6">Revenue by Service</h3>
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
        <h3 className="text-2xl font-black mb-6">User Growth</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={userGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#000" />
              <XAxis dataKey="month" stroke="#000" tick={{fontWeight: 'bold'}} />
              <YAxis stroke="#000" tick={{fontWeight: 'bold'}} />
              <RechartsTooltip contentStyle={{ border: '3px solid black', borderRadius: '0', fontWeight: 'bold', boxShadow: '4px 4px 0px 0px black' }} />
              <Area type="monotone" dataKey="users" stroke="#000" strokeWidth={3} fill="var(--color-accent)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
