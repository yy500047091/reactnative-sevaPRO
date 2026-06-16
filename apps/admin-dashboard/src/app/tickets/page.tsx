'use client';

import React, { useState } from 'react';

// Mock Support Tickets
const mockTickets = [
  {
    id: 'TKT-2026-00041',
    customer: 'Karan Mehra',
    category: 'payment',
    priority: 'high',
    status: 'open',
    subject: 'Razorpay order debited twice',
    description: 'I attempted booking plumbing services and the Razorpay gateway reported an error, but my bank account was charged twice for ₹548. Please process a refund.',
    messages: [
      { sender: 'customer', text: 'Hi, my payment was deducted twice but booking shows pending.', time: '02:30 PM' },
      { sender: 'bot', text: 'Checking your transaction history... Please wait.', time: '02:30 PM' },
    ],
  },
  {
    id: 'TKT-2026-00042',
    customer: 'Priya Sen',
    category: 'worker_behavior',
    priority: 'medium',
    status: 'resolved',
    subject: 'Worker arrived late',
    description: 'The cleaning service professional arrived 45 minutes past the scheduled slots without calling.',
    messages: [
      { sender: 'customer', text: 'My assigned worker Mahesh is very late.', time: '11:15 AM' },
      { sender: 'agent', text: 'Checking with the professional. We apologize for the delay.', time: '11:20 AM' },
      { sender: 'agent', text: 'Mahesh had a flat tire, he is en route now.', time: '11:25 AM' },
    ],
  },
];

export default function SupportDesk() {
  const [tickets, setTickets] = useState(mockTickets);
  const [selectedTicket, setSelectedTicket] = useState<typeof mockTickets[0] | null>(mockTickets[0]);
  const [replyText, setReplyText] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  const handleSendMessage = () => {
    if (!replyText || !selectedTicket) return;

    const newMessage = {
      sender: 'agent',
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedTickets = tickets.map((t) => {
      if (t.id === selectedTicket.id) {
        return {
          ...t,
          messages: [...t.messages, newMessage],
        };
      }
      return t;
    });

    setTickets(updatedTickets);
    // Maintain focus on the active ticket
    const updatedSelected = updatedTickets.find((t) => t.id === selectedTicket.id);
    if (updatedSelected) setSelectedTicket(updatedSelected);

    setReplyText('');
  };

  const handleResolveTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'resolved' } : t))
    );
    if (selectedTicket?.id === id) {
      setSelectedTicket((prev) => (prev ? { ...prev, status: 'resolved' } : null));
    }
    alert('Ticket marked as resolved. Confirmation email sent.');
  };

  return (
    <div className="space-y-6 h-[calc(100vh-180px)] flex flex-col">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Support Desk</h1>
        <p className="text-slate-500 text-sm">Resolve complaints, check transaction issues, and converse with customers.</p>
      </div>

      <div className="flex-1 flex gap-6 min-h-0 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Left: Tickets List */}
        <div className="w-1/3 border-r border-slate-200 flex flex-col">
          <div className="p-4 bg-slate-50 font-semibold text-xs text-slate-500 uppercase tracking-wider border-b border-slate-200">
            Tickets Queue ({tickets.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-4 cursor-pointer hover:bg-slate-50 transition ${
                  selectedTicket?.id === ticket.id ? 'bg-indigo-50/50 border-l-4 border-indigo-600' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-400">{ticket.id}</span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded font-bold border ${
                      ticket.status === 'open'
                        ? 'bg-red-50 text-red-600 border-red-200'
                        : 'bg-green-50 text-green-700 border-green-200'
                    }`}
                  >
                    {ticket.status.toUpperCase()}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-slate-800 truncate">{ticket.subject}</h4>
                <p className="text-xs text-slate-500 mt-1">{ticket.customer} • {ticket.category}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Conversation Chat Space */}
        {selectedTicket ? (
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header info */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-xs font-bold text-slate-400">{selectedTicket.id}</span>
                <h3 className="text-base font-bold text-slate-800">{selectedTicket.subject}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Raised by: <span className="font-semibold text-slate-700">{selectedTicket.customer}</span></p>
              </div>
              {selectedTicket.status === 'open' && (
                <button
                  onClick={() => handleResolveTicket(selectedTicket.id)}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-semibold text-xs rounded transition shadow-sm"
                >
                  Mark Resolved
                </button>
              )}
            </div>

            {/* Conversation Log */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
              {/* Ticket description bubble */}
              <div className="p-4 bg-slate-200/50 rounded-lg text-slate-700 text-sm border border-slate-200 max-w-2xl">
                <p className="font-bold text-xs text-slate-500 mb-1">ORIGINAL COMPLAINT DESCRIPTION</p>
                {selectedTicket.description}
              </div>

              {/* Message thread */}
              {selectedTicket.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'customer' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-md rounded-lg p-3 text-sm ${
                      msg.sender === 'customer'
                        ? 'bg-white text-slate-800 shadow-sm border border-slate-100'
                        : msg.sender === 'bot'
                        ? 'bg-slate-200 text-slate-700 font-mono text-xs border border-slate-300'
                        : 'bg-indigo-600 text-white shadow-md'
                    }`}
                  >
                    <p className="text-xs font-semibold opacity-70 mb-1 uppercase tracking-wider">
                      {msg.sender === 'customer' ? selectedTicket.customer : msg.sender === 'bot' ? 'ServeEase Bot' : 'Support Agent'}
                    </p>
                    <p>{msg.text}</p>
                    <p className="text-[10px] text-right mt-1 opacity-60">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply Input Box */}
            <div className="p-4 border-t border-slate-200 flex items-center gap-3">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your reply to customer..."
                className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
              />
              <button
                onClick={handleSendMessage}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-lg transition"
              >
                Send
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <span className="text-4xl mb-2">💬</span>
            <p className="text-sm font-semibold">Select a support ticket to begin chat resolving.</p>
          </div>
        )}
      </div>
    </div>
  );
}
