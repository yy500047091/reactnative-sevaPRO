'use client';

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

// Mock Data
const bookingTrendData = [
  { day: 'Mon', bookings: 120, revenue: 42000 },
  { day: 'Tue', bookings: 150, revenue: 53000 },
  { day: 'Wed', bookings: 180, revenue: 64000 },
  { day: 'Thu', bookings: 220, revenue: 81000 },
  { day: 'Fri', bookings: 270, revenue: 95000 },
  { day: 'Sat', bookings: 340, revenue: 125000 },
  { day: 'Sun', bookings: 310, revenue: 110000 },
];

const categoryData = [
  { name: 'Plumbing', value: 340, color: '#4F46E5' },
  { name: 'AC Service', value: 280, color: '#0EA5E9' },
  { name: 'Cleaning', value: 410, color: '#10B981' },
  { name: 'Electrical', value: 190, color: '#F59E0B' },
  { name: 'Salon/Haircut', value: 240, color: '#EC4899' },
];

const mockLiveWorkers = [
  { id: '1', name: 'Ramesh Kumar', service: 'Plumbing', lat: 28.6139, lng: 77.2090, status: 'On a Job' },
  { id: '2', name: 'Amit Sharma', service: 'Cleaning', lat: 28.6250, lng: 77.2200, status: 'Online/Available' },
  { id: '3', name: 'Sanjay Singh', service: 'AC Repair', lat: 28.5950, lng: 77.2400, status: 'On a Job' },
  { id: '4', name: 'Vijay Patel', service: 'Electrical', lat: 28.6300, lng: 77.1900, status: 'Online/Available' },
];

export default function DashboardOverview() {
  const [metrics, setMetrics] = useState({
    totalBookingsToday: 245,
    activeJobsCount: 42,
    onlineWorkersCount: 78,
    pendingApprovalsCount: 5,
    openComplaintsCount: 3,
    revenueToday: 89450,
  });

  const [liveWorkers, setLiveWorkers] = useState(mockLiveWorkers);

  // Simulate real-time movement of online workers on map
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveWorkers((prev) =>
        prev.map((worker) => {
          // Add a tiny random offset to lat/lng to simulate active movement
          const offsetLat = (Math.random() - 0.5) * 0.001;
          const offsetLng = (Math.random() - 0.5) * 0.001;
          return {
            ...worker,
            lat: Number((worker.lat + offsetLat).toFixed(4)),
            lng: Number((worker.lng + offsetLng).toFixed(4)),
          };
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-slate-500 text-sm">Real-time platform usage and financial overview.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Revenue Today</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">₹{metrics.revenueToday.toLocaleString()}</span>
          <span className="text-xs text-green-600 font-medium mt-1">▲ +12% from yesterday</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bookings Today</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{metrics.totalBookingsToday}</span>
          <span className="text-xs text-green-600 font-medium mt-1">▲ +8% from last week</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Online Workers</span>
          <span className="text-3xl font-bold text-slate-800 mt-2">{metrics.onlineWorkersCount}</span>
          <span className="text-xs text-slate-400 mt-1">Active GPS signals streaming</span>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Registrations</span>
          <span className="text-3xl font-bold text-amber-600 mt-2">{metrics.pendingApprovalsCount}</span>
          <span className="text-xs text-amber-500 font-medium mt-1">Requires document verification</span>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Bookings & Revenue Line Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800 mb-6">Revenue & Bookings Trend (Weekly)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip formatter={(value) => `₹${value}`} />
                <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue" stroke="#4F46E5" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories breakdown pie chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800 mb-6">Bookings by Category</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-600 font-medium">{cat.name}</span>
                </div>
                <span className="text-slate-800 font-semibold">{cat.value} bookings</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Worker GPS Tracking Map */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-semibold text-slate-800">Live Worker Tracking Map</h3>
            <p className="text-xs text-slate-500">Real-time spatial distribution of active professionals.</p>
          </div>
          <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-200 animate-pulse">
            ● Real-Time Update Stream (Socket.io)
          </span>
        </div>

        {/* Map Layout (Simulated high-fidelity map interface) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 rounded-xl h-96 relative overflow-hidden flex flex-col justify-between p-6">
            {/* Mock Map Grid lines / Background */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Draggable Mock Map Markers */}
            {liveWorkers.map((worker) => (
              <div
                key={worker.id}
                className="absolute transition-all duration-1000 ease-in-out transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{
                  top: `${((worker.lat - 28.58) / 0.06) * 100}%`,
                  left: `${((worker.lng - 77.18) / 0.08) * 100}%`,
                }}
              >
                {/* Ping animation for active jobs */}
                {worker.status === 'On a Job' && (
                  <span className="absolute inline-flex h-6 w-6 rounded-full bg-indigo-400 opacity-75 animate-ping -top-1 -left-1" />
                )}
                {/* Marker Pin */}
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white shadow-lg ${
                    worker.status === 'On a Job' ? 'bg-indigo-600' : 'bg-green-500'
                  }`}
                />
                {/* Tooltip on hover */}
                <div className="absolute left-6 -top-4 bg-slate-900 text-white text-[10px] px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none border border-slate-700">
                  <p className="font-semibold">{worker.name}</p>
                  <p className="text-slate-400">{worker.service} • {worker.status}</p>
                </div>
              </div>
            ))}

            <div className="z-10 flex items-center justify-between">
              <span className="bg-slate-800 text-slate-300 text-[10px] px-3 py-1.5 rounded-lg border border-slate-700 font-mono">
                Lat: 28.6139 | Lng: 77.2090 (New Delhi)
              </span>
            </div>

            <div className="z-10 bg-slate-800/80 backdrop-blur border border-slate-700 p-4 rounded-lg flex items-center justify-between text-white">
              <div>
                <p className="text-xs font-semibold">Live Simulation Grid</p>
                <p className="text-[10px] text-slate-400">Updates position coordinates every 5s</p>
              </div>
              <div className="flex gap-2">
                <span className="flex items-center text-[10px]"><span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-1.5" /> Available</span>
                <span className="flex items-center text-[10px]"><span className="w-2.5 h-2.5 rounded-full bg-indigo-600 mr-1.5" /> Busy</span>
              </div>
            </div>
          </div>

          {/* List of Live Workers */}
          <div className="border border-slate-200 rounded-xl p-4 overflow-y-auto max-h-96 space-y-4">
            <h4 className="text-sm font-semibold text-slate-800">Active Professionals ({liveWorkers.length})</h4>
            <div className="divide-y divide-slate-100">
              {liveWorkers.map((worker) => (
                <div key={worker.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{worker.name}</p>
                    <p className="text-[10px] text-slate-500">{worker.service} • Lat: {worker.lat}</p>
                  </div>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded font-semibold border ${
                      worker.status === 'On a Job'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-green-50 text-green-700 border-green-200'
                    }`}
                  >
                    {worker.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
