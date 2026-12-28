import { useMemo, useState } from 'react';
import { loginUser, registerUser } from '../services/api';
import {
  getPasswordStrength,
  validateLoginForm,
  validateRegisterForm,
} from '../utils/authValidators';

/* ---------- Small inline icons ---------- */
const Icon = {
  user: (
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" />
  ),
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.6-1.4 1.8-2 3-2s2.4.6 3 2M14 10h4M14 13h3" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 9-9M17 6l3 3M15 8l2 2" />
    </>
  ),
  plus: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
};

const SvgIcon = ({ name, className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {Icon[name]}
  </svg>
);

/* ---------- Form building blocks ---------- */
function FormField({ id, label, icon, error, rightLabel, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-semibold text-zinc-200">
          {label}
        </label>
        {rightLabel}
      </div>
      <div
        className={`flex items-center gap-3 rounded-lg border bg-[#111114] px-3.5 transition focus-within:ring-2 ${
          error
            ? 'border-rose-500/60 focus-within:ring-rose-500/20'
            : 'border-zinc-800 focus-within:border-indigo-500/60 focus-within:ring-indigo-500/20'
        }`}
      >
        <span className={error ? 'text-rose-400' : 'text-zinc-500'}>
          <SvgIcon name={icon} />
        </span>
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  'w-full bg-transparent py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none';

function PasswordInput({ id, value, onChange, onBlur, placeholder, error, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <input
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
        aria-label={visible ? 'Sembunyikan passkey' : 'Tampilkan passkey'}
      >
        <SvgIcon name={visible ? 'eyeOff' : 'eye'} />
      </button>
    </>
  );
}

function StrengthMeter({ password }) {
  const { score, label } = getPasswordStrength(password);
  const colors = ['bg-zinc-800', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-indigo-500'];
  return (
    <div className="space-y-1.5 pt-1">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-colors ${i <= score ? colors[score] : 'bg-zinc-800'}`}
          />
        ))}
      </div>
      <p className="text-[10px] font-mono tracking-widest text-zinc-500">
        PASSKEY STRENGTH: <span className="text-zinc-300">{label}</span>
      </p>
    </div>
  );
}

function Checkbox({ id, checked, onChange, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-start gap-2.5 cursor-pointer select-none">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          className="mt-0.5 h-3.5 w-3.5 accent-indigo-600 cursor-pointer"
        />
        <span className="text-[11px] text-zinc-400 leading-relaxed">{children}</span>
      </label>
      {error && <p className="mt-1 text-[11px] text-rose-400">{error}</p>}
    </div>
  );
}

/* ---------- Generic form state hook ---------- */
function useAuthForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const allErrors = useMemo(() => validate(values), [values, validate]);
  const visibleErrors = Object.fromEntries(
    Object.entries(allErrors).filter(([key]) => submitted || touched[key]),
  );

  const bind = (name) => ({
    value: values[name],
    onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })),
    onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
  });

  const bindCheckbox = (name) => ({
    checked: values[name],
    onChange: (e) => {
      setValues((prev) => ({ ...prev, [name]: e.target.checked }));
      setTouched((prev) => ({ ...prev, [name]: true }));
    },
  });

  return {
    values,
    errors: visibleErrors,
    isValid: Object.keys(allErrors).length === 0,
    bind,
    bindCheckbox,
    markSubmitted: () => setSubmitted(true),
  };
}

/* ---------- Login form ---------- */
function LoginForm({ onSuccess, onSwitch }) {
  const form = useAuthForm(
    { identifier: '', password: '', rememberMe: true },
    validateLoginForm,
  );
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    form.markSubmitted();
    setServerError('');
    if (!form.isValid) return;

    setLoading(true);
    try {
      const result = await loginUser(form.values);
      onSuccess(result, form.values.rememberMe);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <Header
        title="Unlock Your Vault"
        subtitle="Enter your Keeper credentials to open your personal game archive."
      />

      {serverError && <ServerAlert message={serverError} />}

      <FormField id="identifier" label="Keeper ID or Email" icon="user" error={form.errors.identifier}>
        <input
          id="identifier"
          type="text"
          autoComplete="username"
          placeholder="Lorekeeper01 or keeper@lorekeeper.gg"
          aria-invalid={Boolean(form.errors.identifier)}
          aria-describedby={form.errors.identifier ? 'identifier-error' : undefined}
          className={inputClass}
          {...form.bind('identifier')}
        />
      </FormField>

      <FormField
        id="password"
        label="Vault Passkey"
        icon="lock"
        error={form.errors.password}
        rightLabel={
          <button
            type="button"
            onClick={() => setServerError('Fitur reset passkey belum tersedia. Hubungi admin Lorekeeper.')}
            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
          >
            Forgot passkey?
          </button>
        }
      >
        <PasswordInput
          id="password"
          placeholder="Enter your vault passkey"
          autoComplete="current-password"
          error={form.errors.password}
          {...form.bind('password')}
        />
      </FormField>

      <Checkbox id="rememberMe" {...form.bindCheckbox('rememberMe')}>
        Keep this terminal unlocked for 14 days
      </Checkbox>

      <SubmitButton loading={loading} icon="key" loadingText="Unlocking...">
        Enter Vault
      </SubmitButton>

      <p className="text-center text-xs text-zinc-500">
        New to Lorekeeper?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer">
          Initialize a new Vault
        </button>
      </p>
    </form>
  );
}

/* ---------- Register form ---------- */
function RegisterForm({ onSuccess, onSwitch }) {
  const form = useAuthForm(
    { username: '', email: '', password: '', agreeTerms: false },
    validateRegisterForm,
  );
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    form.markSubmitted();
    setServerError('');
    if (!form.isValid) return;

    setLoading(true);
    try {
      const result = await registerUser(form.values);
      onSuccess(result, false);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Header
        title="Create Your Vault"
        subtitle="Set up your Keeper identity to start archiving your personal game list."
      />

      {serverError && <ServerAlert message={serverError} />}

      <FormField id="username" label="Keeper Handle" icon="id" error={form.errors.username}>
        <input
          id="username"
          type="text"
          autoComplete="username"
          placeholder="Lorekeeper01"
          maxLength={20}
          aria-invalid={Boolean(form.errors.username)}
          aria-describedby={form.errors.username ? 'username-error' : undefined}
          className={inputClass}
          {...form.bind('username')}
        />
      </FormField>

      <FormField id="email" label="Email Address" icon="mail" error={form.errors.email}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="keeper@lorekeeper.gg"
          aria-invalid={Boolean(form.errors.email)}
          aria-describedby={form.errors.email ? 'email-error' : undefined}
          className={inputClass}
          {...form.bind('email')}
        />
      </FormField>

      <div>
        <FormField id="newPassword" label="Vault Passkey" icon="lock" error={form.errors.password}>
          <PasswordInput
            id="newPassword"
            placeholder="Create a strong passkey (min. 8 chars)"
            autoComplete="new-password"
            error={form.errors.password}
            {...form.bind('password')}
          />
        </FormField>
        <StrengthMeter password={form.values.password} />
      </div>

      <Checkbox id="agreeTerms" error={form.errors.agreeTerms} {...form.bindCheckbox('agreeTerms')}>
        I agree to the Lorekeeper Archive Terms and Privacy Policy.
      </Checkbox>

      <SubmitButton loading={loading} icon="plus" loadingText="Initializing...">
        Initialize Vault
      </SubmitButton>

      <p className="text-center text-xs text-zinc-500">
        Already have a Vault?{' '}
        <button type="button" onClick={onSwitch} className="font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer">
          Unlock existing Vault
        </button>
      </p>
    </form>
  );
}

/* ---------- Shared pieces ---------- */
const Header = ({ title, subtitle }) => (
  <div className="space-y-1.5">
    <h2 className="text-3xl font-bold tracking-tight text-zinc-50">{title}</h2>
    <p className="text-xs text-zinc-400">{subtitle}</p>
  </div>
);

const ServerAlert = ({ message }) => (
  <div role="alert" className="rounded-lg border border-rose-800/50 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-300">
    {message}
  </div>
);

const SubmitButton = ({ loading, icon, loadingText, children }) => (
  <button
    type="submit"
    disabled={loading}
    className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(79,70,229,0.25)] transition cursor-pointer"
  >
    {loading ? (
      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
    ) : (
      <SvgIcon name={icon} />
    )}
    {loading ? loadingText : children}
  </button>
);

function BrandPanel({ mode }) {
  const isLogin = mode === 'login';
  return (
    <aside className="hidden lg:flex flex-col justify-between border-r border-zinc-800/80 p-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-[0_0_15px_rgba(79,70,229,0.4)]">
            L
          </div>
          <span className="text-sm font-bold tracking-wider">LOREKEEPER</span>
        </div>
        <span className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-[10px] font-mono tracking-widest text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> ARCHIVE ONLINE
        </span>
      </div>

      <div className="space-y-8">
        <div className="relative flex h-52 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/30">
          <div className="absolute inset-8 border border-dashed border-zinc-800 rounded" />
          <div className="relative flex h-28 w-28 items-center justify-center">
            <div className={`absolute inset-0 border border-zinc-600 ${isLogin ? 'rotate-45 rounded-md' : 'rounded-full border-dashed'}`} />
            <div className="w-11 h-11 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xl font-bold shadow-[0_0_25px_rgba(79,70,229,0.5)]">
              {isLogin ? 'L' : '+'}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-zinc-50">
            {isLogin ? 'Keep every world you have played.' : 'Claim your personal Keeper space.'}
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
            {isLogin
              ? 'A quiet, obsidian space built to catalog your personal game collection without storefront clutter.'
              : 'Set up your private credentials once and keep your favorite titles organized in one calm, focused vault.'}
          </p>
        </div>
      </div>

      <div className="flex justify-between border-t border-zinc-800/80 pt-4 text-[10px] font-mono tracking-widest text-zinc-500">
        <span>VAULT PROTOCOL V2.4</span>
        <span>{isLogin ? 'ENCRYPTED LOCAL & CLOUD INDEX' : 'ZERO ADS • ZERO STOREFRONT NOISE'}</span>
      </div>
    </aside>
  );
}

/* ---------- Page ---------- */
export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');

  const tabs = [
    { id: 'login', label: 'Sign In' },
    { id: 'register', label: 'Create Vault' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 font-sans antialiased flex items-center justify-center p-4 sm:p-6">
      <div className="grid w-full max-w-6xl min-h-[680px] overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0d0d10] lg:grid-cols-2">
        <BrandPanel mode={mode} />

        <main className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm space-y-6">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1" role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => setMode(tab.id)}
                  className={`rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === tab.id ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {mode === 'login' ? (
              <LoginForm key="login" onSuccess={onAuthenticated} onSwitch={() => setMode('register')} />
            ) : (
              <RegisterForm key="register" onSuccess={onAuthenticated} onSwitch={() => setMode('login')} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
