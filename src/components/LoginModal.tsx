import React, { useState } from 'react';
import { ArrowRight, Check, Mail, X } from 'lucide-react';
import './LoginModal.css';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="sanziq-login-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#1B2A33]/55 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="sanziq-login-panel relative isolate w-full max-w-md overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-br from-[#DCEAF3] via-white to-[#FFE9F5] p-6 text-left shadow-[0_32px_90px_rgba(27,42,51,0.3)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <span className="pointer-events-none absolute -left-20 -top-24 -z-10 h-52 w-52 rounded-full bg-[#DCEAF3] blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-24 -right-16 -z-10 h-52 w-52 rounded-full bg-[#FFE9F5] blur-3xl" aria-hidden="true" />

        <div className="relative z-10 mb-5 flex items-center justify-between">
          <span className="text-xl font-semibold tracking-[-0.03em] text-[#1B2A33]">Creator Portal</span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-[#58707F]/15 bg-white/55 p-2 text-[#58707F] transition-colors hover:bg-white hover:text-[#1B2A33]"
            aria-label="Close creator portal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="relative z-10 space-y-3 py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B2A33] text-white shadow-[0_10px_24px_rgba(27,42,51,0.22)]">
              <Check className="h-5 w-5" />
            </div>
            <h4 className="text-lg font-semibold text-[#1B2A33]">Magic Link Sent</h4>
            <p className="text-xs leading-relaxed text-[#52666F]">
              Check your inbox at <span className="font-semibold text-[#58707F]">{email}</span> for instant dashboard access.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#52666F]">
                Creator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#708691]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="creator@brand.com"
                  className="sanziq-login-input w-full rounded-xl border border-[#C7D5DC] bg-white/75 py-2.5 pl-10 pr-4 text-xs text-[#1B2A33] placeholder-[#82949C] outline-none transition-shadow focus:border-[#58707F] focus:ring-4 focus:ring-[#DCEAF3]/70 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#52666F]">Password</label>
                <a
                  href="#forgot"
                  onClick={(event) => { event.preventDefault(); alert('Reset link sent to your email.'); }}
                  className="sanziq-login-forgot text-xs font-medium text-[#58707F] hover:text-[#1B2A33] hover:underline"
                >
                  Forgot?
                </a>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••••••"
                className="sanziq-login-input w-full rounded-xl border border-[#C7D5DC] bg-white/75 px-4 py-2.5 text-xs text-[#1B2A33] placeholder-[#82949C] outline-none transition-shadow focus:border-[#58707F] focus:ring-4 focus:ring-[#FFE9F5]/75 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="sanziq-login-submit flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B2A33] py-3 text-xs font-semibold tracking-wide text-white shadow-[0_10px_22px_rgba(27,42,51,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#2A414E] hover:shadow-[0_13px_26px_rgba(27,42,51,0.24)]"
            >
              <span>Access Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="pt-2 text-center text-[10px] text-[#708691]">
              Protected by 256-bit SSL encrypted Stripe verification
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
