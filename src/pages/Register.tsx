import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, HardHat, Store } from 'lucide-react';
import AuthLayout, {
  authErrorText,
  authField,
  authIconButton,
  authLabel,
  authPrimaryButton,
} from '@/components/AuthLayout';
import SearchSelect from '@/components/SearchSelect';
import { useAuth } from '@/contexts/AuthContext';
import { clearGoogleIdentity, readGoogleIdentity } from '@/lib/googleAuth';
import { isSupabaseConfigured, sendEmailOtp, verifyEmailOtp } from '@/lib/emailOtp';
import { CITY_SUGGESTIONS, canonicalCity } from '@/lib/places';
import { findUserByEmail } from '@/lib/storage';
import { syncProfileToCloud } from '@/lib/profilesDb';
import { notifySuccess } from '@/lib/toast';
import { User, UserRole } from '@/types';
import { isValidPhone } from '@/types/profile';

type Step = 'account' | 'verify' | 'profile';

const STEP_LABELS: Record<Step, string> = {
  account: 'Step 1 of 3 Â· Account',
  verify: 'Step 2 of 3 Â· Verify email',
  profile: 'Step 3 of 3 Â· Details',
};

const onlyDigits = (value: string) => value.replace(/\D/g, '').slice(0, 10);

/**
 * Signup is a three-step flow for email accounts:
 * account details â†’ emailed 6-digit code â†’ contact details.
 * Google signups skip straight to the contact step, since Google verified the email.
 */
const Register: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user, register } = useAuth();

  // Set by /auth/callback when Google returned an email we have never seen.
  const [pendingGoogle] = useState(() => readGoogleIdentity());
  const googleSignup = searchParams.get('complete') === '1' && Boolean(pendingGoogle);

  const [step, setStep] = useState<Step>(googleSignup ? 'profile' : 'account');

  const [fullName, setFullName] = useState(googleSignup ? pendingGoogle?.name ?? '' : '');
  const [email, setEmail] = useState(googleSignup ? pendingGoogle?.email ?? '' : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [otp, setOtp] = useState('');
  const [resendIn, setResendIn] = useState(0);

  const [role, setRole] = useState<UserRole>('contractor');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'dealer' ? '/dealer' : '/marketplace', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const requestCode = async (address: string) => {
    setBusy(true);
    const result = await sendEmailOtp(address, fullName.trim());
    setBusy(false);
    if (result.error) {
      setFormError(result.error);
      return false;
    }
    setOtp('');
    setResendIn(60);
    return true;
  };

  const handleAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const address = email.trim().toLowerCase();
    if (findUserByEmail(address)) {
      setErrors({ email: 'This email already has an account. Log in instead.' });
      return;
    }

    setEmail(address);
    if (await requestCode(address)) setStep('verify');
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setErrors({ otp: 'Enter the 6-digit code from the email' });
      return;
    }
    setErrors({});

    setBusy(true);
    const result = await verifyEmailOtp(email, code);
    setBusy(false);

    if (result.error) {
      setErrors({ otp: result.error });
      return;
    }
    setStep('profile');
  };

  const handleResend = async () => {
    if (resendIn > 0) return;
    setFormError('');
    if (await requestCode(email)) notifySuccess('A new code is on its way.');
  };

  const handleProfile = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!phone || !isValidPhone(phone)) nextErrors.phone = 'Enter a valid 10-digit phone number';
    if (!city.trim()) {
      nextErrors.city = 'City is required';
    } else if (!canonicalCity(city)) {
      nextErrors.city = 'Pick a city from the list';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const accountEmail = googleSignup ? pendingGoogle?.email ?? email : email;
    const newUser: User = {
      name: fullName.trim(),
      email: accountEmail.trim().toLowerCase(),
      phone: `+91${phone}`,
      whatsapp: `+91${phone}`,
      area: canonicalCity(city) ?? city.trim(),
      // Google accounts have no local password; loginUser sends them to the Google button.
      password: googleSignup ? '' : password,
      role,
      createdAt: new Date().toISOString(),
      ...(googleSignup
        ? { authProvider: 'google' as const }
        : { emailVerifiedAt: new Date().toISOString() }),
    };

    const result = register(newUser);
    if (!result.success) {
      setFormError(result.error || 'Could not create the account.');
      return;
    }

    void syncProfileToCloud(newUser);
    if (googleSignup) clearGoogleIdentity();
  };

  const roleCardClasses = (value: UserRole) =>
    `flex h-auto flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111c2e] focus-visible:ring-offset-2 ${
      role === value
        ? 'border-2 border-[#111c2e] bg-[#f4f0e8] text-[#111c2e]'
        : 'border border-[#d9d2c4] bg-white text-[#374151] hover:border-[#c7c1b3]'
    }`;

  const copy = googleSignup
    ? {
        eyebrow: undefined,
        title: 'Finish setting up your account',
        subtitle: 'Google confirmed your email. Add the details dealers use to reach you.',
      }
    : step === 'account'
      ? {
          eyebrow: STEP_LABELS.account,
          title: 'Create your account',
          subtitle: 'We email a 6-digit code to confirm the address before the account opens.',
        }
      : step === 'verify'
        ? {
            eyebrow: STEP_LABELS.verify,
            title: 'Check your email',
            subtitle: `Enter the 6-digit code we sent to ${email}.`,
          }
        : {
            eyebrow: STEP_LABELS.profile,
            title: 'Your contact details',
            subtitle: 'Dealers and contractors reach you with these.',
          };

  const footer = googleSignup ? (
    <>
      Wrong Google account?{' '}
      <button
        type="button"
        onClick={() => {
          clearGoogleIdentity();
          navigate('/login', { replace: true });
        }}
        className="font-semibold text-[#111c2e] hover:underline"
      >
        Use a different one
      </button>
    </>
  ) : step === 'verify' ? (
    <>
      Wrong email?{' '}
      <button
        type="button"
        onClick={() => {
          setStep('account');
          setOtp('');
          setResendIn(0);
          setErrors({});
          setFormError('');
        }}
        className="font-semibold text-[#111c2e] hover:underline"
      >
        Use a different one
      </button>
    </>
  ) : (
    <>
      Already registered?{' '}
      <Link to="/login" className="font-semibold text-[#111c2e] hover:underline">
        Log In
      </Link>
    </>
  );

  return (
    <AuthLayout>
      {copy.eyebrow && (
        <p className="text-center text-xs font-semibold uppercase tracking-[0.08em] text-[#8a8272] md:text-left">
          {copy.eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-center text-[1.9rem] font-bold tracking-tight text-[#111c2e] md:text-left md:text-[2.2rem]">
        {copy.title}
      </h2>
      <p className="mt-2 text-center text-[15px] text-[#5b6472] md:text-left">{copy.subtitle}</p>

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#fecaca] bg-[#fff1f2] p-3 text-sm font-medium text-[#b91c1c]"
        >
          {formError}
        </div>
      )}

      {step === 'account' && (
        <form onSubmit={handleAccount} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className={authLabel}>
              Full Name
            </label>
            <input
              id="reg-name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="e.g. Ramesh Patil"
              aria-invalid={Boolean(errors.fullName)}
              className={authField}
            />
            {errors.fullName && <p className={authErrorText}>{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className={authLabel}>
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              className={authField}
            />
            {errors.email && <p className={authErrorText}>{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className={authLabel}>
              Create password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 6 characters"
                aria-invalid={Boolean(errors.password)}
                className={`${authField} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className={authIconButton}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && <p className={authErrorText}>{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="reg-confirm-password" className={authLabel}>
              Confirm password
            </label>
            <div className="relative">
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className={`${authField} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((value) => !value)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                className={authIconButton}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && <p className={authErrorText}>{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={busy} className={authPrimaryButton}>
            {busy ? 'Sending codeâ€¦' : 'Send code'}
          </button>

          {!isSupabaseConfigured && (
            <p className="text-xs leading-relaxed text-[#6b7280]">
              Email codes need the Supabase project URL and anon key in{' '}
              <code className="text-[#374151]">.env.local</code>.
            </p>
          )}
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerify} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-otp" className={authLabel}>
              Verification code
            </label>
            <input
              id="reg-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) => {
                setOtp(event.target.value.replace(/\D/g, '').slice(0, 6));
                setErrors((current) => ({ ...current, otp: '' }));
              }}
              placeholder="123456"
              aria-invalid={Boolean(errors.otp)}
              aria-describedby="reg-otp-hint"
              className={`${authField} text-center text-lg font-semibold tracking-[0.3em] tabular-nums`}
            />
            {errors.otp && <p className={authErrorText}>{errors.otp}</p>}
            <p id="reg-otp-hint" className="mt-1.5 text-xs text-[#6b7280]">
              Six digits, valid for one hour. Check the spam folder if it is not there.
            </p>
          </div>

          <button type="submit" disabled={busy} className={authPrimaryButton}>
            {busy ? 'Checkingâ€¦' : 'Verify and continue'}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={resendIn > 0 || busy}
              className="text-xs font-semibold text-[#111c2e] hover:underline disabled:pointer-events-none disabled:opacity-50"
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
            </button>
          </div>
        </form>
      )}

      {step === 'profile' && (
        <form onSubmit={handleProfile} className="mt-7 space-y-4" noValidate>
          <div>
            <span className={authLabel}>Email</span>
            <div className="flex h-12 w-full items-center rounded-xl border border-[#d9d2c4] bg-[#f4f0e8] px-4 text-[15px] text-[#374151]">
              <span className="truncate">{googleSignup ? pendingGoogle?.email : email}</span>
              <span className="ml-auto shrink-0 pl-2 text-xs font-medium text-[#6b7280]">
                {googleSignup ? 'Google' : 'Verified'}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="reg-name" className={authLabel}>
              Full Name
            </label>
            <input
              id="reg-name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="e.g. Ramesh Patil"
              aria-invalid={Boolean(errors.fullName)}
              className={authField}
            />
            {errors.fullName && <p className={authErrorText}>{errors.fullName}</p>}
          </div>

          <fieldset>
            <legend className={authLabel}>I am aâ€¦</legend>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('contractor')}
                aria-pressed={role === 'contractor'}
                className={roleCardClasses('contractor')}
              >
                <HardHat className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm font-semibold">Contractor</span>
                <span className="text-[11px] leading-snug opacity-80">
                  Buying materials for projects
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRole('dealer')}
                aria-pressed={role === 'dealer'}
                className={roleCardClasses('dealer')}
              >
                <Store className="h-4 w-4" aria-hidden="true" />
                <span className="text-sm font-semibold">Dealer</span>
                <span className="text-[11px] leading-snug opacity-80">
                  Selling materials from my shop
                </span>
              </button>
            </div>
          </fieldset>

          <div>
            <label htmlFor="reg-phone" className={authLabel}>
              Phone Number
            </label>
            <div className="flex h-12 overflow-hidden rounded-xl border border-[#d9d2c4] bg-[#f4f0e8] focus-within:border-[#111c2e] focus-within:ring-2 focus-within:ring-[#111c2e]/30">
              <span className="flex items-center border-r border-[#d9d2c4] bg-[#eae4d8] px-3 text-sm font-medium text-[#6b7280]">
                +91
              </span>
              <input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(event) => setPhone(onlyDigits(event.target.value))}
                placeholder="98765 43210"
                aria-invalid={Boolean(errors.phone)}
                className="h-full w-full px-4 text-[15px] text-[#111827] tabular-nums placeholder:text-[#9ca3af] focus:outline-none"
              />
            </div>
            {errors.phone && <p className={authErrorText}>{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="reg-city" className={authLabel}>
              City
            </label>
            <SearchSelect
              id="reg-city"
              value={city}
              onChange={(value) => {
                setCity(value);
                setErrors((current) => ({ ...current, city: '' }));
              }}
              options={CITY_SUGGESTIONS}
              placeholder="Start typing, e.g. Pune"
              emptyText="No city in the list"
              invalid={Boolean(errors.city)}
              aria-label="City"
            />
            {errors.city && <p className={authErrorText}>{errors.city}</p>}
          </div>

          <button type="submit" className={authPrimaryButton}>
            {googleSignup ? 'Save details' : 'Create account'}
          </button>
        </form>
      )}

      {footer && <div className="mt-6 text-center text-[15px] text-[#374151]">{footer}</div>}
    </AuthLayout>
  );
};

export default Register;
