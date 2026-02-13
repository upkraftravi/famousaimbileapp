import React, { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Music, Mail, ArrowRight, Loader2, KeyRound, ArrowLeft } from 'lucide-react';

type Step = 'email' | 'otp';

const LoginScreen: React.FC = () => {
  const { sendOtp, verifyOtp } = useAuth();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    setError('');
    setLoading(true);
    const ok = await sendOtp(email);
    setLoading(false);
    if (ok) {
      setStep('otp');
    } else {
      setError('Failed to send code. Please check your email and try again.');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    if (newOtp.every(d => d !== '') && value) {
      handleVerifyOtp(newOtp.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length >= 4) {
      e.preventDefault();
      const newOtp = [...otp];
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pasted[i] || '';
      }
      setOtp(newOtp);
      if (pasted.length === 6) {
        handleVerifyOtp(pasted);
      } else {
        otpRefs.current[pasted.length]?.focus();
      }
    }
  };

  const handleVerifyOtp = async (code?: string) => {
    const otpCode = code || otp.join('');
    if (otpCode.length < 4) {
      setError('Please enter the complete code');
      return;
    }
    setError('');
    setLoading(true);
    const ok = await verifyOtp(email, otpCode);
    setLoading(false);
    if (!ok) {
      setError('Invalid code. Please try again.');
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      {/* Header decoration */}
      <div className="relative overflow-hidden pt-16 pb-8 px-6">
        <div className="absolute top-0 left-0 w-72 h-72 bg-indigo-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-60" />
        <div className="absolute top-20 right-0 w-48 h-48 bg-purple-100 rounded-full translate-x-1/3 opacity-60" />
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
            <Music className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">TutorSync</h1>
          <p className="text-sm text-gray-500 mt-1">Music lessons, simplified</p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 pt-8">
        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">Welcome back</h2>
              <p className="text-sm text-gray-500">Enter your email to receive a login code</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  placeholder="you@example.com"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  autoFocus
                  autoComplete="email"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-500 flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-red-500" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !email}
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Continue</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div>
              <button
                onClick={() => { setStep('email'); setOtp(['', '', '', '', '', '']); setError(''); }}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />Back
              </button>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">Enter verification code</h2>
              <p className="text-sm text-gray-500">
                We sent a 6-digit code to <span className="font-medium text-gray-700">{email}</span>
              </p>
            </div>

            <div className="flex items-center justify-center gap-1" onPaste={handleOtpPaste}>
              <KeyRound className="w-5 h-5 text-indigo-500 mr-2" />
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { otpRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  className="w-11 h-12 text-center text-lg font-semibold rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  autoFocus={i === 0}
                />
              ))}
            </div>

            {error && (
              <p className="text-sm text-red-500 text-center flex items-center justify-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-red-500" />{error}
              </p>
            )}

            <button
              onClick={() => handleVerifyOtp()}
              disabled={loading || otp.some(d => !d)}
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Sign In'}
            </button>

            <button
              onClick={() => { setLoading(true); sendOtp(email).finally(() => setLoading(false)); }}
              disabled={loading}
              className="w-full text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors disabled:text-indigo-300"
            >
              Resend code
            </button>
          </div>
        )}
      </div>

      <div className="px-6 py-6">
        <p className="text-xs text-gray-400 text-center">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
