// src/components/modals/CommsTerminal.jsx
import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Send, Terminal } from 'lucide-react';
import { retroAudio } from '../../utils/audio';

export default function CommsTerminal({ contact }) {
  const [copied, setCopied] = useState(false);
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [transmitted, setTransmitted] = useState(false);

  const email = contact?.email || 'hello@coreward.dev';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      retroAudio.playChime();
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      retroAudio.playBlip(300, 0.08);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    retroAudio.playChime();
    setTransmitted(true);
  };

  return (
    <div className="mt-4 space-y-4 border-2 border-amber-400/50 bg-slate-950/90 p-3.5">
      {/* Direct Coordinates & Links */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-amber-300" />
          <span className="text-xs font-bold text-amber-200">{email}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="flex items-center gap-1.5 border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">COPIED</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>COPY EMAIL</span>
              </>
            )}
          </button>

          {contact?.github && (
            <a
              href={contact.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
            >
              <span>GITHUB</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {contact?.crate && (
            <a
              href={contact.crate}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
            >
              <span>CRATES.IO</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {/* Subterranean Uplink Form */}
      {transmitted ? (
        <div className="border border-emerald-500/50 bg-emerald-950/30 p-3 text-center">
          <p className="font-pixel text-[10px] text-emerald-300">
            SIGNAL RECEIVED AT SURFACE RELAY
          </p>
          <p className="mt-1.5 text-xs text-slate-300">
            Packet routed from 6,371 km depth. Expect a response soon.
          </p>
          <button
            type="button"
            onClick={() => {
              setTransmitted(false);
              setMessage('');
            }}
            className="mt-3 border border-emerald-400/60 px-3 py-1 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/20"
          >
            SEND ANOTHER PACKET
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
              Return Frequency (Your Email / Handle)
            </label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="you@domain.com"
              className="w-full border-2 border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-400">
              Transmission Payload
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Collaborate on Rust systems, ML infra, or creative engineering..."
              className="w-full border-2 border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="pixel-btn flex items-center gap-2 border-2 border-amber-400 bg-amber-500/20 px-3.5 py-2 text-[10px] text-amber-300"
            >
              <Send className="h-3.5 w-3.5" />
              <span>TRANSMIT TO SURFACE</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}