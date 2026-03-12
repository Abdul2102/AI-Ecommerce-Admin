import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
    ShoppingBag, Mail, Lock, Loader2, Eye, EyeOff,
    ArrowLeft, RefreshCw, CheckCircle, Shield
} from 'lucide-react';

// ─── Step 1: Email + Password Form ─────────────────────────────────────────
function CredentialsStep({ onSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) { toast.error('Please fill in all fields'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            // Dev mode: if OTP returned directly in response
            if (data.devOtp) {
                toast('📧 Dev mode: OTP shown below (configure email in .env for real emails)', { icon: '🔧' });
            }
            onSuccess({ email: data.email, maskedEmail: data.maskedEmail, devOtp: data.devOtp });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@shop.com"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            <button
                id="login-submit"
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30 mt-2"
            >
                {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending OTP...</>
                    : <><Shield className="w-4 h-4" /> Login</>
                }
            </button>

            {/* Demo credentials */}
            <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                <p className="text-xs text-slate-400 text-center font-medium uppercase tracking-wider mb-2">Demo Credentials</p>
                <div className="space-y-1 text-center">
                    <p className="text-sm text-slate-300"><span className="text-slate-500">Email:</span> admin@shop.com</p>
                    <p className="text-sm text-slate-300"><span className="text-slate-500">Password:</span> admin123</p>
                </div>
            </div>
        </form>
    );
}

// ─── Step 2: OTP Verification Form ─────────────────────────────────────────
function OtpStep({ email, maskedEmail, devOtp, onBack, onVerified }) {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(60);
    const [verified, setVerified] = useState(false);
    const inputRefs = useRef([]);
    const { login: setUserInfo } = useAuth();

    // Focus first input on mount
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    // Countdown timer for resend
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setInterval(() => setCountdown(c => c - 1), 1000);
        return () => clearInterval(timer);
    }, [countdown]);

    // Auto-fill devOtp in dev mode
    useEffect(() => {
        if (devOtp) {
            const digits = devOtp.split('');
            setOtp(digits);
        }
    }, [devOtp]);

    const handleInput = (value, index) => {
        // Handle paste of full OTP
        if (value.length > 1) {
            const digits = value.replace(/\D/g, '').slice(0, 6).split('');
            const newOtp = [...otp];
            digits.forEach((d, i) => { if (index + i < 6) newOtp[index + i] = d; });
            setOtp(newOtp);
            const nextIndex = Math.min(index + digits.length, 5);
            inputRefs.current[nextIndex]?.focus();
            return;
        }
        // Single digit
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) inputRefs.current[index + 1]?.focus();
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const otpString = otp.join('');
        if (otpString.length !== 6) { toast.error('Please enter the complete 6-digit OTP'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/auth/verify-otp', { email, otp: otpString });
            // Store in localStorage
            localStorage.setItem('userInfo', JSON.stringify(data));
            setVerified(true);
            setTimeout(() => onVerified(data), 800);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid OTP. Try again.');
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        try {
            const { data } = await api.post('/auth/resend-otp', { email });
            toast.success(data.message || 'New OTP sent!');
            setCountdown(60);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
            if (data.devOtp) {
                const digits = data.devOtp.split('');
                setOtp(digits);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to resend OTP');
        } finally {
            setResending(false);
        }
    };

    // Auto-submit when all 6 digits filled
    useEffect(() => {
        if (otp.every(d => d !== '') && !loading && !verified) {
            handleVerify();
        }
    }, [otp]);

    if (verified) {
        return (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
                    <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <p className="text-white font-semibold text-lg">Verified! Logging in...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Email indicator */}
            <div className="text-center">
                <div className="w-14 h-14 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Mail className="w-7 h-7 text-indigo-400" />
                </div>
                <p className="text-slate-300 text-sm">OTP sent to</p>
                <p className="text-white font-semibold mt-1">{maskedEmail}</p>
                <p className="text-slate-500 text-xs mt-1">Check your inbox · Valid for 10 minutes</p>
            </div>

            {/* Dev mode banner */}
            {devOtp && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center">
                    <p className="text-amber-400 text-xs font-medium">🔧 Dev Mode — OTP auto-filled: <span className="font-mono font-bold">{devOtp}</span></p>
                    <p className="text-amber-500/70 text-xs mt-0.5">Configure ADMIN_EMAIL in .env for real emails</p>
                </div>
            )}

            {/* OTP Input boxes */}
            <div className="flex gap-2 justify-center">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        id={`otp-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleInput(e.target.value, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        onFocus={(e) => e.target.select()}
                        className={`w-12 h-14 text-center text-xl font-bold rounded-xl border-2 bg-white/10 text-white focus:outline-none transition-all duration-200
              ${digit
                                ? 'border-indigo-500 bg-indigo-500/20'
                                : 'border-white/20 focus:border-indigo-400'
                            }`}
                        style={{ caretColor: 'transparent' }}
                    />
                ))}
            </div>

            {/* Verify button */}
            <button
                id="verify-otp-btn"
                onClick={handleVerify}
                disabled={loading || otp.some(d => d === '')}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30"
            >
                {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</>
                    : <><CheckCircle className="w-4 h-4" /> Verify OTP</>
                }
            </button>

            {/* Resend + Back */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Change email
                </button>

                <button
                    onClick={handleResend}
                    disabled={countdown > 0 || resending}
                    className="flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 disabled:text-slate-600 disabled:cursor-not-allowed"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                    {countdown > 0 ? `Resend in ${countdown}s` : resending ? 'Sending...' : 'Resend OTP'}
                </button>
            </div>
        </div>
    );
}

// ─── Main Login Page ────────────────────────────────────────────────────────
export default function LoginPage() {
    const [step, setStep] = useState(1); // 1 = credentials, 2 = otp
    const [otpData, setOtpData] = useState(null);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleCredentialsSuccess = (data) => {
        setOtpData(data);
        setStep(2);
        toast.success('OTP sent! Check your email 📧');
    };

    const handleOtpVerified = (userData) => {
        // AuthContext reads from localStorage which was already set
        window.location.href = '/dashboard';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
            {/* Background blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500 rounded-full opacity-10 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full opacity-10 blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600 rounded-full opacity-5 blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-500/30 mb-4">
                        <ShoppingBag className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">ShopAdmin</h1>
                    <p className="text-slate-400 mt-1">E-Commerce Management Platform</p>
                </div>

                {/* Card */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                    {/* Step indicator */}
                    <div className="flex items-center gap-3 mb-6">
                        {/* Step 1 */}
                        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-white' : 'text-slate-600'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                ${step > 1 ? 'bg-green-500' : step === 1 ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                                {step > 1 ? '✓' : '1'}
                            </div>
                            <span className="text-xs font-medium hidden sm:block">Credentials</span>
                        </div>
                        <div className={`flex-1 h-0.5 rounded ${step > 1 ? 'bg-indigo-500' : 'bg-slate-700'}`} />
                        {/* Step 2 */}
                        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-white' : 'text-slate-600'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                ${step === 2 ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                                2
                            </div>
                            <span className="text-xs font-medium hidden sm:block">Verify OTP</span>
                        </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-semibold text-white mb-6">
                        {step === 1 ? 'Sign in to your account' : 'Enter verification code'}
                    </h2>

                    {/* Steps */}
                    {step === 1 ? (
                        <CredentialsStep onSuccess={handleCredentialsSuccess} />
                    ) : (
                        <OtpStep
                            email={otpData?.email}
                            maskedEmail={otpData?.maskedEmail}
                            devOtp={otpData?.devOtp}
                            onBack={() => setStep(1)}
                            onVerified={handleOtpVerified}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
