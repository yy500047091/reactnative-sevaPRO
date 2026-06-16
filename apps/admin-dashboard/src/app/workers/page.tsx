'use client';

import React, { useState } from 'react';

// Mock Pending and Approved Workers
const mockWorkers = [
  {
    id: 'w101',
    name: 'Santosh Yadav',
    phone: '+91 98765 43210',
    email: 'santosh@gmail.com',
    service: 'Plumbing',
    exp: 6,
    status: 'pending',
    appliedDate: '2026-06-14',
    docs: {
      selfie: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      aadhaar: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=400',
      pan: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    },
  },
  {
    id: 'w102',
    name: 'Mahesh Chawla',
    phone: '+91 91234 56789',
    email: 'mahesh.c@gmail.com',
    service: 'AC Service',
    exp: 4,
    status: 'pending',
    appliedDate: '2026-06-15',
    docs: {
      selfie: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=200',
      aadhaar: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=400',
      pan: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    },
  },
  {
    id: 'w103',
    name: 'Gopal Soni',
    phone: '+91 88888 77777',
    email: 'gopal.soni@gmail.com',
    service: 'Electrical',
    exp: 9,
    status: 'approved',
    appliedDate: '2026-06-10',
    docs: {
      selfie: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      aadhaar: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=400',
      pan: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=400',
    },
  },
];

export default function WorkerApprovals() {
  const [workers, setWorkers] = useState(mockWorkers);
  const [selectedWorker, setSelectedWorker] = useState<typeof mockWorkers[0] | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');

  const handleApprove = (id: string) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'approved' } : w))
    );
    setSelectedWorker(null);
    alert('Worker approved successfully! Notification sent.');
  };

  const handleReject = (id: string) => {
    if (!rejectReason) {
      alert('Please specify a rejection reason.');
      return;
    }
    setWorkers((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'rejected' } : w))
    );
    setSelectedWorker(null);
    setIsRejecting(false);
    setRejectReason('');
    alert(`Worker application rejected. Reason sent to applicant.`);
  };

  const filteredWorkers = workers.filter((w) => {
    if (activeTab === 'pending') return w.status === 'pending';
    return true; // Return all workers
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Worker Registrations</h1>
        <p className="text-slate-500 text-sm">Verify background check documents and approve service professionals.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 text-sm font-semibold transition ${
            activeTab === 'pending'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Pending Review ({workers.filter((w) => w.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 text-sm font-semibold transition ${
            activeTab === 'all'
              ? 'border-b-2 border-indigo-600 text-indigo-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          All Workers ({workers.length})
        </button>
      </div>

      {/* Workers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase border-b border-slate-200">
              <th className="px-6 py-4">Professional</th>
              <th className="px-6 py-4">Service Category</th>
              <th className="px-6 py-4">Experience</th>
              <th className="px-6 py-4">Applied Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {filteredWorkers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                  No worker applications found matching this status.
                </td>
              </tr>
            ) : (
              filteredWorkers.map((worker) => (
                <tr key={worker.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={worker.docs.selfie}
                        alt={worker.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{worker.name}</p>
                        <p className="text-xs text-slate-500">{worker.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">{worker.service}</td>
                  <td className="px-6 py-4">{worker.exp} Years</td>
                  <td className="px-6 py-4">{worker.appliedDate}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                        worker.status === 'approved'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : worker.status === 'rejected'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {worker.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedWorker(worker)}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded transition"
                    >
                      Review Profile
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {selectedWorker && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Review Application - {selectedWorker.name}</h3>
              <button
                onClick={() => {
                  setSelectedWorker(null);
                  setIsRejecting(false);
                }}
                className="text-slate-400 hover:text-slate-700 text-lg font-semibold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 flex-1">
              <div className="flex gap-6 items-center">
                <img
                  src={selectedWorker.docs.selfie}
                  alt={selectedWorker.name}
                  className="w-24 h-24 rounded-full object-cover border-2 border-indigo-100"
                />
                <div className="space-y-1">
                  <p className="text-xl font-bold text-slate-900">{selectedWorker.name}</p>
                  <p className="text-sm text-slate-500">Service: <span className="font-semibold text-slate-700">{selectedWorker.service}</span> ({selectedWorker.exp} Years Exp)</p>
                  <p className="text-sm text-slate-500">Contact: {selectedWorker.phone} | {selectedWorker.email}</p>
                </div>
              </div>

              {/* Documents Side-by-Side */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Verification Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">Aadhaar Card (ID Proof)</p>
                    <img
                      src={selectedWorker.docs.aadhaar}
                      alt="Aadhaar Card"
                      className="w-full h-40 object-cover rounded border border-slate-200 bg-white"
                    />
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">PAN Card (Tax Proof)</p>
                    <img
                      src={selectedWorker.docs.pan}
                      alt="PAN Card"
                      className="w-full h-40 object-cover rounded border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Rejection input box */}
              {isRejecting && (
                <div className="space-y-2 animate-fadeIn">
                  <label className="text-xs font-bold text-slate-500 uppercase">Reason for Rejection</label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Provide details on why the documents were rejected (e.g. Blurry photo, expired ID)"
                    className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                    rows={3}
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                onClick={() => {
                  setSelectedWorker(null);
                  setIsRejecting(false);
                }}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-sm rounded transition"
              >
                Close
              </button>

              {selectedWorker.status === 'pending' && (
                <div className="flex gap-3">
                  {!isRejecting ? (
                    <>
                      <button
                        onClick={() => setIsRejecting(true)}
                        className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-sm rounded transition"
                      >
                        Reject Application
                      </button>
                      <button
                        onClick={() => handleApprove(selectedWorker.id)}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm rounded shadow transition"
                      >
                        Approve Professional
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsRejecting(false)}
                        className="px-4 py-2 text-slate-500 text-sm font-semibold hover:underline"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReject(selectedWorker.id)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded shadow transition"
                      >
                        Submit Rejection
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
