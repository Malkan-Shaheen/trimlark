import React, { useState } from 'react';
import { X, Lock, Mail, ArrowRight, Check } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#FAF8F5] border border-[#EAE5DC] shadow-2xl p-6 sm:p-8 text-left overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <span className="font-['Playfair_Display'] font-bold text-xl text-[#10232A]">
              Creator Portal
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#788A92] hover:text-[#10232A] hover:bg-[#EAE5DC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="text-center py-6 space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#D49B37]/20 text-[#D49B37] flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <h4 className="font-['Playfair_Display'] text-lg font-bold text-[#10232A]">
              Magic Link Sent
            </h4>
            <p className="text-xs text-[#52636B]">
              Check your inbox at <span className="text-[#D49B37] font-semibold">{email}</span> for instant dashboard access.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#52636B] mb-1.5">
                Creator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C9DA4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="creator@brand.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#EAE5DC] rounded-xl text-xs sm:text-sm text-[#10232A] placeholder-[#8C9DA4] focus:outline-none focus:border-[#D49B37]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#52636B]">
                  Password
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Reset link sent to your email.'); }} className="text-xs text-[#D49B37] hover:underline">
                  Forgot?
                </a>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 bg-white border border-[#EAE5DC] rounded-xl text-xs sm:text-sm text-[#10232A] placeholder-[#8C9DA4] focus:outline-none focus:border-[#D49B37]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#D49B37] hover:bg-[#C28B2B] text-white font-semibold text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>Access Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="pt-2 text-center text-[10px] text-[#8C9DA4]">
              Protected by 256-bit SSL encrypted Stripe verification
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
