'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Tab = 'dashboard' | 'users';

export default function LoginPage() {
  const router = useRouter();

  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusPass,  setFocusPass]  = useState(false);
  const [loggedIn,   setLoggedIn]   = useState(false);
  const [activeTab,  setActiveTab]  = useState<Tab>('dashboard');
  const [navigating, setNavigating] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    setLoggedIn(true);
  }

  async function handleGo() {
    setNavigating(true);
    await new Promise(r => setTimeout(r, 600));
    router.push(activeTab === 'dashboard' ? '/dashboard' : '/users');
  }

  // ── Shared BG ─────────────────────────────────────────────
  const BG = (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#060818]" />
      {/* Gradient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-blue-700   rounded-full opacity-25 blur-3xl animate-blob" />
      <div className="absolute top-[30%]  right-[-10%] w-80 h-80 bg-violet-700 rounded-full opacity-20 blur-3xl animate-blob animation-delay-2000" />
      <div className="absolute bottom-[-15%] left-[25%] w-72 h-72 bg-indigo-600 rounded-full opacity-20 blur-3xl animate-blob animation-delay-4000" />
      <div className="absolute bottom-[10%] right-[5%]  w-64 h-64 bg-cyan-600  rounded-full opacity-15 blur-3xl animate-blob animation-delay-3000" />
      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.15) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#060818_100%)]" />
    </div>
  );

  // ══════════════════════════════════════════════════════════
  //  AFTER LOGIN — destination switcher
  // ══════════════════════════════════════════════════════════
  if (loggedIn) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {BG}
        <div className="relative z-10 w-full max-w-sm mx-4">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 rounded-3xl blur opacity-50 animate-pulse" />
          <div className="relative bg-white/8 backdrop-blur-2xl border border-white/15 rounded-3xl px-8 py-10 shadow-2xl">

            {/* Success header */}
            <div className="flex flex-col items-center mb-7">
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-xl shadow-emerald-500/30">
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-[#060818] animate-ping" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-[#060818]" />
              </div>
              <h2 className="text-2xl font-bold text-white">Access Granted</h2>
              <p className="text-white/40 text-sm mt-1">Choose your destination</p>
              <span className="mt-3 flex items-center gap-1.5 bg-white/8 border border-white/10 text-white/50 text-xs px-3 py-1.5 rounded-full">
                <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>
                {email}
              </span>
            </div>

            {/* Tab switcher */}
            <div className="bg-white/5 border border-white/8 rounded-2xl p-1.5 mb-5">
              <div className="grid grid-cols-2 gap-1 relative">
                <div className={`absolute top-0 bottom-0 w-1/2 rounded-xl transition-all duration-300 ease-in-out ${
                  activeTab === 'dashboard'
                    ? 'left-0 bg-gradient-to-r from-blue-600 to-cyan-600 shadow-lg shadow-blue-600/30'
                    : 'left-1/2 bg-gradient-to-r from-violet-600 to-purple-600 shadow-lg shadow-violet-600/30'
                }`} />

                {/* Dashboard tab */}
                <button onClick={() => setActiveTab('dashboard')}
                  className={`relative z-10 flex flex-col items-center gap-1.5 py-4 rounded-xl transition-all duration-200 ${activeTab === 'dashboard' ? 'text-white' : 'text-white/35 hover:text-white/60'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                  <span className="text-xs font-bold">Dashboard</span>
                  <span className={`text-[10px] ${activeTab === 'dashboard' ? 'text-cyan-200' : 'text-white/25'}`}>Content + Media</span>
                </button>

                {/* Users tab */}
                <button onClick={() => setActiveTab('users')}
                  className={`relative z-10 flex flex-col items-center gap-1.5 py-4 rounded-xl transition-all duration-200 ${activeTab === 'users' ? 'text-white' : 'text-white/35 hover:text-white/60'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                  <span className="text-xs font-bold">Users</span>
                  <span className={`text-[10px] ${activeTab === 'users' ? 'text-purple-200' : 'text-white/25'}`}>Manage Accounts</span>
                </button>
              </div>
            </div>

            {/* Preview */}
            <div className={`rounded-2xl border p-4 mb-5 ${activeTab === 'dashboard' ? 'bg-blue-500/8 border-blue-500/15' : 'bg-violet-500/8 border-violet-500/15'}`}>
              {activeTab === 'dashboard' ? (
                <div className="flex flex-col gap-2.5">
                  <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Mobile Backend Panel</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[{l:'Content',v:'Cards',c:'text-cyan-400'},{l:'API',v:'Live',c:'text-emerald-400'},{l:'Flutter',v:'Ready',c:'text-blue-300'}].map(s=>(
                      <div key={s.l} className="bg-white/5 rounded-xl py-2.5 text-center">
                        <p className={`text-sm font-bold ${s.c}`}>{s.v}</p>
                        <p className="text-white/35 text-[10px] mt-0.5">{s.l}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-white/30 text-[11px]">Manage content, images, home page, shop — all reflected on Flutter mobile.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">User Management</p>
                  {['Create · Edit · Delete users','Search by name or email','Data stored in MySQL','API: GET / POST / PUT / DELETE'].map(a=>(
                    <div key={a} className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2">
                      <span className="w-1 h-1 bg-violet-400 rounded-full shrink-0" />
                      <span className="text-white/50 text-xs">{a}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Go button */}
            <button onClick={handleGo} disabled={navigating}
              className={`relative w-full overflow-hidden text-white font-bold py-3.5 rounded-xl shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-60 ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 shadow-blue-600/30'
                  : 'bg-gradient-to-r from-violet-600 to-purple-500 hover:from-violet-500 hover:to-purple-400 shadow-violet-600/30'
              }`}>
              {navigating
                ? <span className="flex items-center justify-center gap-2"><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Opening…</span>
                : <span className="flex items-center justify-center gap-2">
                    Open {activeTab === 'dashboard' ? 'Mobile Backend' : 'User Management'}
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
                  </span>
              }
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
            </button>

            <button onClick={() => { setLoggedIn(false); setError(''); }}
              className="w-full text-center text-white/25 hover:text-white/50 text-xs mt-4 transition">
              ← Switch account
            </button>
          </div>
        </div>
        <style>{BLOB_CSS}</style>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════
  //  LOGIN FORM
  // ══════════════════════════════════════════════════════════
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {BG}

      <div className="relative z-10 w-full max-w-sm mx-4">
        {/* Glow border */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 rounded-3xl blur opacity-40 animate-pulse" />

        <div className="relative bg-white/8 backdrop-blur-2xl border border-white/12 rounded-3xl overflow-hidden shadow-2xl">

          {/* ── Top brand strip ── */}
          <div className="bg-gradient-to-r from-blue-700/60 to-violet-700/60 px-8 pt-8 pb-6 flex flex-col items-center border-b border-white/8">

            {/* Phone + API icon */}
            <div className="flex items-end gap-3 mb-5">
              {/* Phone mockup */}
              <div className="relative">
                <div className="w-11 h-[72px] bg-gradient-to-b from-slate-700 to-slate-900 rounded-[14px] border-2 border-white/20 flex flex-col items-center justify-between py-1.5 shadow-xl">
                  <div className="w-4 h-0.5 bg-white/30 rounded-full" />
                  <div className="flex flex-col gap-0.5 w-7">
                    <div className="h-1 bg-cyan-400/80 rounded-full" />
                    <div className="h-1 bg-blue-400/60 rounded-full w-4/5" />
                    <div className="h-1 bg-violet-400/60 rounded-full w-3/5" />
                  </div>
                  <div className="w-3 h-3 rounded-full border border-white/30" />
                </div>
                {/* Live dot */}
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[#060818] animate-ping" />
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[#060818]" />
              </div>

              {/* Arrow */}
              <svg className="w-5 h-5 text-white/40 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
              </svg>

              {/* API server icon */}
              <div className="w-11 h-[72px] bg-gradient-to-b from-blue-700/80 to-indigo-900/80 rounded-[14px] border-2 border-white/15 flex flex-col items-center justify-center gap-1 shadow-xl">
                <svg className="w-5 h-5 text-cyan-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                </svg>
                <span className="text-[8px] font-bold text-cyan-300/80">API</span>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white tracking-tight text-center">Mobile Backend</h1>
            <p className="text-white/40 text-sm mt-1 text-center">Admin panel for your Flutter app</p>

            {/* Stack badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              {[
                { label: 'Flutter',  dot: 'bg-cyan-400',    desc: 'Mobile' },
                { label: 'Laravel',  dot: 'bg-red-400',     desc: ':8000'  },
                { label: 'MySQL',    dot: 'bg-orange-400',  desc: 'XAMPP'  },
                { label: 'Next.js',  dot: 'bg-white',       desc: ':3000'  },
              ].map(b => (
                <span key={b.label} className="flex items-center gap-1.5 bg-white/8 border border-white/10 text-white/60 text-[11px] font-medium px-2.5 py-1 rounded-full">
                  <span className={`w-1.5 h-1.5 rounded-full ${b.dot}`} />
                  {b.label}
                  <span className="text-white/30">{b.desc}</span>
                </span>
              ))}
            </div>
          </div>

          {/* ── Form ── */}
          <div className="px-8 py-7">
            <form onSubmit={handleLogin} className="flex flex-col gap-4">

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5H4.5a2.25 2.25 0 00-2.25 2.25m19.5 0l-9.75 6.75L2.25 6.75" />
                  </svg>
                  Admin Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocusEmail(true)}
                    onBlur={() => setFocusEmail(false)}
                    placeholder="admin@example.com"
                    autoComplete="email"
                    className={`w-full bg-white/8 border rounded-xl px-4 py-3.5 text-sm text-white placeholder-white/20 focus:outline-none transition ${
                      focusEmail ? 'border-cyan-400/60 bg-white/12 shadow-lg shadow-cyan-500/10' : 'border-white/10 hover:border-white/20'
                    }`}
                  />
                  {focusEmail && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" />}
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.5a4.5 4.5 0 10-9 0v3M5.25 10.5h13.5A1.5 1.5 0 0120.25 12v7.5A1.5 1.5 0 0118.75 21H5.25a1.5 1.5 0 01-1.5-1.5V12a1.5 1.5 0 011.5-1.5z" />
                  </svg>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusPass(true)}
                    onBlur={() => setFocusPass(false)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={`w-full bg-white/8 border rounded-xl px-4 py-3.5 pr-11 text-sm text-white placeholder-white/20 focus:outline-none transition ${
                      focusPass ? 'border-cyan-400/60 bg-white/12 shadow-lg shadow-cyan-500/10' : 'border-white/10 hover:border-white/20'
                    }`}
                  />
                  {focusPass && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" />}
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition">
                    {showPass
                      ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                      : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    }
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 bg-red-500/12 border border-red-500/25 text-red-300 text-xs rounded-xl px-4 py-3">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9.303 3.376c.866 1.5-.217 3.374-1.948 3.374H4.645c-1.73 0-2.813-1.874-1.948-3.374l7.228-12.5c.866-1.5 3.032-1.5 3.898 0l3.48 6.025" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Forgot */}
              <div className="flex items-center justify-between -mt-1">
                <span className="text-[11px] text-white/25">Backend admin access only</span>
                <button type="button" className="text-xs text-white/30 hover:text-cyan-400 transition">Forgot?</button>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="relative w-full overflow-hidden bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:via-blue-400 hover:to-cyan-400 disabled:opacity-50 text-white font-bold py-4 rounded-xl shadow-xl shadow-blue-600/25 transition-all duration-200 active:scale-[0.98]">
                {loading
                  ? <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                      Authenticating…
                    </span>
                  : <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                      </svg>
                      Sign In to Backend
                    </span>
                }
                {!loading && <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />}
              </button>
            </form>

            {/* Footer tech stack */}
            <div className="flex items-center justify-center gap-3 mt-6 pt-5 border-t border-white/6">
              {[
                { icon: '📱', label: 'Flutter' },
                { icon: '⚡', label: 'Laravel 11' },
                { icon: '🗄️', label: 'MySQL' },
                { icon: '▲',  label: 'Next.js 16' },
              ].map(t => (
                <div key={t.label} className="flex flex-col items-center gap-1">
                  <span className="text-base">{t.icon}</span>
                  <span className="text-[9px] font-medium text-white/25">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{BLOB_CSS}</style>
    </div>
  );
}

const BLOB_CSS = `
  @keyframes blob{0%{transform:translate(0,0) scale(1)}33%{transform:translate(20px,-15px) scale(1.08)}66%{transform:translate(-15px,10px) scale(0.94)}100%{transform:translate(0,0) scale(1)}}
  .animate-blob{animation:blob 10s infinite ease-in-out}
  .animation-delay-2000{animation-delay:2s}
  .animation-delay-3000{animation-delay:3s}
  .animation-delay-4000{animation-delay:4s}
`;
