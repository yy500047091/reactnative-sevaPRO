'use client';

import React, { useState } from 'react';

// Mock Bookings
const mockBookings = [
  {
    id: 'SRV-2026-92841',
    customer: { name: 'Karan Mehra', phone: '+91 99999 11111' },
    worker: { name: 'Amit Sharma', phone: '+91 91234 56789' },
    service: 'AC Repair',
    subService: 'Gas Charging',
    scheduled: '2026-06-16 10:00 AM',
    status: 'worker_assigned',
    amount: 1499,
    address: 'Flat 405, Block B, Green Heights, Sector 62, Noida',
    timeline: [
      { status: 'pending', note: 'Booking requested by customer', time: '2026-06-15 02:30 PM' },
      { status: 'confirmed', note: 'Payment captured via Razorpay', time: '2026-06-15 02:32 PM' },
      { status: 'worker_assigned', note: 'Assigned Amit Sharma', time: '2026-06-15 02:40 PM' },
    ],
  },
  {
    id: 'SRV-2026-10492',
    customer: { name: 'Priya Sen', phone: '+91 88888 22222' },
    worker: { name: 'Ramesh Kumar', phone: '+91 98765 43210' },
    service: 'Plumbing',
    subService: 'Tap Leak Repair',
    scheduled: '2026-06-15 03:00 PM',
    status: 'completed',
    amount: 450,
    address: 'House 12, Road 4, Sector 15, Gurgaon',
    timeline: [
      { status: 'pending', note: 'Booking requested by customer', time: '2026-06-15 11:00 AM' },
      { status: 'confirmed', note: 'Payment captured via Razorpay', time: '2026-06-15 11:01 AM' },
      { status: 'worker_assigned', note: 'Assigned Ramesh Kumar', time: '2026-06-15 11:10 AM' },
      { status: 'arrived', note: 'Worker OTP verified', time: '2026-06-15 03:02 PM' },
      { status: 'in_progress', note: 'Work started', time: '2026-06-15 03:05 PM' },
      { status: 'completed', note: 'Marked complete. Proof uploaded.', time: '2026-06-15 03:35 PM' },
    ],
  },
  {
    id: 'SRV-2026-78401',
    customer: { name: 'Devendra Goel', phone: '+91 77777 33333' },
    worker: null,
    service: 'Cleaning',
    subService: 'Bathroom Clean',
    scheduled: '2026-06-16 09:00 AM',
    status: 'pending',
    amount: 799,
    address: 'B-12, Green Park Main, New Delhi',
    timeline: [
      { status: 'pending', note: 'Booking requested by customer', time: '2026-06-15 04:00 PM' },
    ],
  },
];

const mockAvailableWorkers = [
  { id: 'w201', name: 'Sanjay Singh', rating: 4.8, distance: '1.2 km' },
  { id: 'w202', name: 'Vijay Patel', rating: 4.6, distance: '3.4 km' },
];

export default function BookingManagement() {
  const [bookings, setBookings] = useState(mockBookings);
  const [selectedBooking, setSelectedBooking] = useState<typeof mockBookings[0] | null>(null);
  const [showReassignPanel, setShowReassignPanel] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  const handleReassign = (workerName: string) => {
    if (!selectedBooking) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === selectedBooking.id
          ? {
              ...b,
              status: 'worker_assigned',
              worker: { name: workerName, phone: '+91 99999 55555' },
              timeline: [
                ...b.timeline,
                {
                  status: 'worker_assigned',
                  note: `Reassigned to ${workerName} by admin override.`,
                  time: new Date().toLocaleString(),
                },
              ],
            }
          : b
      )
    );

    setSelectedBooking(null);
    setShowReassignPanel(false);
    alert('Worker reassigned successfully.');
  };

  const handleCancelBooking = (id: string) => {
    const reason = prompt('Specify cancellation reason:');
    if (!reason) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'cancelled',
              timeline: [
                ...b.timeline,
                {
                  status: 'cancelled',
                  note: `Cancelled by Admin. Reason: ${reason}`,
                  time: new Date().toLocaleString(),
                },
              ],
            }
          : b
      )
    );

    setSelectedBooking(null);
    alert('Booking cancelled and refund initiated.');
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'all') return true;
    return b.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Booking Management</h1>
          <p className="text-slate-500 text-sm">Monitor job pipelines, status steps, and handle emergency dispatch.</p>
        </div>

        {/* Filter Dropdown */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-slate-300 rounded-lg px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="worker_assigned">Worker Assigned</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase border-b border-slate-200">
              <th className="px-6 py-4">Booking ID</th>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Professional</th>
              <th className="px-6 py-4">Service</th>
              <th className="px-6 py-4">Scheduled For</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Total Amount</th>
              <th className="px-6 py-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-slate-400">
                  No bookings found matching this status.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-bold text-slate-900">{b.id}</td>
                  <td className="px-6 py-4">
                    <p className="font-semibold">{b.customer.name}</p>
                    <p className="text-xs text-slate-400">{b.customer.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    {b.worker ? (
                      <div>
                        <p className="font-semibold text-indigo-600">{b.worker.name}</p>
                        <p className="text-xs text-slate-400">{b.worker.phone}</p>
                      </div>
                    ) : (
                      <span className="text-amber-600 font-semibold text-xs bg-amber-50 px-2 py-1 border border-amber-200 rounded">
                        ⌛ Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium">
                    <p>{b.service}</p>
                    <p className="text-xs text-slate-400">{b.subService}</p>
                  </td>
                  <td className="px-6 py-4">{b.scheduled}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                        b.status === 'completed'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : b.status === 'cancelled'
                          ? 'bg-slate-50 text-slate-500 border-slate-200'
                          : b.status === 'pending'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {b.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">₹{b.amount}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded transition"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Booking Details Drawer / Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Booking Inspection - {selectedBooking.id}</h3>
              <button
                onClick={() => {
                  setSelectedBooking(null);
                  setShowReassignPanel(false);
                }}
                className="text-slate-400 hover:text-slate-700 text-lg font-semibold"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">Customer Profile</p>
                  <p className="font-bold text-slate-800">{selectedBooking.customer.name}</p>
                  <p className="text-xs text-slate-500">{selectedBooking.customer.phone}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">Assigned Professional</p>
                  {selectedBooking.worker ? (
                    <>
                      <p className="font-bold text-indigo-600">{selectedBooking.worker.name}</p>
                      <p className="text-xs text-slate-500">{selectedBooking.worker.phone}</p>
                    </>
                  ) : (
                    <p className="text-xs text-amber-600 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded w-max mt-1">Pending Worker dispatch</p>
                  )}
                </div>
              </div>

              {/* Service & Location */}
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Service Description</p>
                <p className="font-semibold text-slate-800">{selectedBooking.service} — {selectedBooking.subService}</p>
                <p className="text-xs text-slate-600 mt-1">📍 {selectedBooking.address}</p>
              </div>

              {/* Booking Timeline */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-400 uppercase">Audit Timeline</p>
                <div className="relative border-l-2 border-slate-200 pl-4 ml-2 space-y-4">
                  {selectedBooking.timeline.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Marker bullet */}
                      <span className="absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white bg-indigo-600 shadow" />
                      <p className="text-xs font-semibold text-slate-800">{step.status.toUpperCase()}</p>
                      <p className="text-xs text-slate-500">{step.note}</p>
                      <p className="text-[10px] text-slate-400">{step.time}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reassignment Action Panel */}
              {showReassignPanel && (
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-4 animate-fadeIn">
                  <p className="text-xs font-bold text-slate-500 uppercase">Choose Worker to Reassign</p>
                  <div className="space-y-2">
                    {mockAvailableWorkers.map((worker) => (
                      <div key={worker.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                        <div>
                          <p className="text-xs font-bold text-slate-800">{worker.name}</p>
                          <p className="text-[10px] text-slate-500">⭐ {worker.rating} • {worker.distance} away</p>
                        </div>
                        <button
                          onClick={() => handleReassign(worker.name)}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded transition"
                        >
                          Assign Shifts
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                {selectedBooking.status !== 'completed' && selectedBooking.status !== 'cancelled' && (
                  <button
                    onClick={() => handleCancelBooking(selectedBooking.id)}
                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm rounded transition"
                  >
                    Force Cancel Booking
                  </button>
                )}
              </div>
              <div className="flex gap-3">
                {selectedBooking.status !== 'completed' && selectedBooking.status !== 'cancelled' && (
                  <button
                    onClick={() => setShowReassignPanel(!showReassignPanel)}
                    className="px-4 py-2 border border-indigo-600 text-indigo-600 font-semibold text-sm rounded hover:bg-indigo-50 transition"
                  >
                    {showReassignPanel ? 'Cancel Selection' : 'Reassign Worker'}
                  </button>
                )}
                <button
                  onClick={() => {
                    setSelectedBooking(null);
                    setShowReassignPanel(false);
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm rounded shadow transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
