import React, { useState } from 'react'
import { ArrowLeft, Mail, Lock, AlertCircle, Loader2, Sparkles, KeyRound, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuthContext } from '../../contexts/useAuthContext'
import { sendPasswordResetOtp } from '../../services/authService'
import { getErrorMessage } from '../../utils/errorUtils'

interface SignInFormProps {
  onBackToWelcome: () => void
  onSwitchToSignUp: () => void
  onSuccess: () => void
}

export const SignInForm: React.FC<SignInFormProps> = ({
  onBackToWelcome,
  onSwitchToSignUp,
  onSuccess,
}) => {
  const { signIn, signInAsGuest, resetPasswordWithOtp } = useAuthContext()

  const [mode, setMode] = useState<'signin' | 'forgot_email' | 'forgot_otp'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [infoMsg, setInfoMsg] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoMsg(null)

    if (!email.trim()) {
      setError('Please enter your email address (e.g. demo@airiq.org).')
      return
    }
    if (!password) {
      setError('Please enter your account password.')
      return
    }

    try {
      setIsSubmitting(true)
      await signIn(email, password)
      onSuccess()
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoMsg(null)

    if (!email.trim()) {
      setError('Please enter your email address to receive the OTP.')
      return
    }

    try {
      setIsSubmitting(true)
      const msg = await sendPasswordResetOtp(email)
      setInfoMsg(msg)
      setMode('forgot_otp')
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Could not send OTP.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetAndSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfoMsg(null)

    try {
      setIsSubmitting(true)
      await resetPasswordWithOtp(email, otp, newPassword)
      onSuccess()
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Could not verify OTP or reset password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // 1-click direct demo login straight to dashboard
  const handleDirectDemoLogin = async () => {
    setError(null)
    setEmail('demo.family@airiq.org')
    setPassword('cleanair2024')
    try {
      setIsSubmitting(true)
      await signIn('demo.family@airiq.org', 'cleanair2024')
      onSuccess()
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Could not sign in with demo account.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGuestDirect = () => {
    signInAsGuest()
    onSuccess()
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 text-slate-900 relative">
      <div className="absolute top-10 right-10 w-80 h-80 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xl relative z-10 space-y-6">
        <button
          onClick={() => {
            if (mode !== 'signin') {
              setMode('signin')
              setError(null)
              setInfoMsg(null)
            } else {
              onBackToWelcome()
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{mode === 'signin' ? 'Back' : 'Back to Sign In'}</span>
        </button>

        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] font-semibold text-blue-700 mb-2">
            {mode === 'signin' ? (
              <Sparkles className="w-3 h-3 text-blue-600" />
            ) : (
              <ShieldCheck className="w-3 h-3 text-blue-600" />
            )}
            <span>{mode === 'signin' ? 'Welcome Back' : 'SMTP Email OTP Recovery'}</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {mode === 'signin'
              ? 'Sign In to AirIQ'
              : mode === 'forgot_email'
                ? 'Reset Your Password'
                : 'Enter 6-Digit OTP'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'signin'
              ? 'Access your synchronized smog radar, diurnal schedule, and action plan.'
              : mode === 'forgot_email'
                ? 'We will email a 6-digit verification code to reset your password and log you straight in.'
                : `Enter the 6-digit code sent to ${email} and choose a new password.`}
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMsg && (
          <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {mode === 'signin' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field with Example */}
            <div className="space-y-1.5">
              <label htmlFor="signin-email" className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Email Address</span>
                <span className="text-[10px] text-slate-400 font-normal">Example: priya@example.com</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. priya.cleanair@gmail.com or demo.family@airiq.org"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
                  autoFocus
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="signin-password" className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Password</span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setInfoMsg(null)
                    setMode('forgot_email')
                  }}
                  className="text-[11px] font-semibold text-cyan-600 hover:text-cyan-700 hover:underline cursor-pointer"
                >
                  Forgot password? (Send OTP)
                </button>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="signin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white font-bold text-xs shadow-lg shadow-blue-500/25 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to CleanAir Assistant →</span>
              )}
            </button>

            {/* Quick 1-click Direct Demo Login & Guest Access */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDirectDemoLogin}
                className="py-2 px-3 rounded-lg bg-cyan-50 border border-cyan-200 text-[11px] text-cyan-700 font-semibold hover:bg-cyan-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-cyan-600" />
                <span>Direct Demo Login</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGuestDirect}
                className="py-2 px-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-semibold hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-slate-500" />
                <span>Continue as Guest</span>
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot_email' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="otp-email" className="text-xs font-semibold text-slate-700">Your Account Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="otp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email to receive 6-digit OTP"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending OTP Email...</span>
                </>
              ) : (
                <span>Send 6-Digit OTP via Email →</span>
              )}
            </button>
          </form>
        )}

        {mode === 'forgot_otp' && (
          <form onSubmit={handleResetAndSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="otp-code" className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>6-Digit OTP Code</span>
                <button
                  type="button"
                  onClick={() => setMode('forgot_email')}
                  className="text-[11px] text-cyan-600 hover:underline cursor-pointer"
                >
                  Change email / Resend
                </button>
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono tracking-[0.35em] text-center text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="otp-new-password" className="text-xs font-semibold text-slate-700">New Password (min 6 chars)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="otp-new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying OTP & Signing In...</span>
                </>
              ) : (
                <span>Verify OTP & Open Dashboard →</span>
              )}
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            New to AirIQ?{' '}
            <button
              onClick={onSwitchToSignUp}
              className="font-bold text-cyan-600 hover:text-cyan-700 hover:underline cursor-pointer"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
