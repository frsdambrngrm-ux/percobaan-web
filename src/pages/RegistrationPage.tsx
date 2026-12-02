import React, { useState } from 'react';
import { CheckCircle2, Upload, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { formatIDR } from '../types';

interface SubmissionResult {
  id: string;
  category: '5K' | '2K';
  fullName: string;
  jerseySize: string;
  registrationFee: number;
  donationContribution: number;
  paymentStatus: string;
}

interface LookupResult {
  id: string;
  category: '5K' | '2K';
  full_name: string;
  jersey_size: string;
  registration_fee: number;
  donation_contribution: number;
  payment_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

export function RegistrationPage() {
  const { lang, summary, refreshSummary } = useApp();
  const t = getT(lang);

  const [category, setCategory] = useState<'5K' | '2K'>('5K');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<string>(t.register.genderOptions[0]);
  const [address, setAddress] = useState('');
  const [jerseySize, setJerseySize] = useState<'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'>('M');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [proofName, setProofName] = useState('');
  const [proofData, setProofData] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState<SubmissionResult | null>(null);

  // Lookup existing registration
  const [lookupCode, setLookupCode] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(lang === 'id' ? 'Ukuran berkas maksimal 5 MB.' : 'File size must not exceed 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProofData(String(reader.result || ''));
      setProofName(file.name);
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!proofData) {
      setErrorMsg(lang === 'id' ? 'Mohon unggah bukti transfer terlebih dahulu.' : 'Please upload your payment proof before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          fullName,
          email,
          whatsapp,
          dob,
          gender,
          address,
          jerseySize,
          emergencyContact,
          paymentProofData: proofData,
          paymentProofName: proofName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Submission failed');
      } else {
        setSubmitted(data);
        await refreshSummary();
      }
    } catch {
      setErrorMsg(lang === 'id' ? 'Gagal terhubung ke server.' : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    setLookupLoading(true);
    try {
      const params = new URLSearchParams({ code: lookupCode, email: lookupEmail });
      const res = await fetch(`/api/registrations/lookup?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Not found');
      } else {
        setLookupResult(data);
      }
    } catch {
      setLookupError('Lookup failed');
    } finally {
      setLookupLoading(false);
    }
  };

  const statusLabel = (st: string) => {
    if (st === 'verified') return t.register.statusVerified;
    if (st === 'rejected') return t.register.statusRejected;
    return t.register.statusPending;
  };

  return (
    <div className="pt-16">
      <section className="bg-[#102B22] text-[#F7F5EC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
            25 APRIL 2027 · PARKIR TIMUR GBK
          </p>
          <h1 className="mt-3 font-display text-5xl sm:text-7xl font-extrabold tracking-tight leading-[0.94] text-white">
            {t.register.headline}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#F7F5EC]/80 max-w-2xl">
            {t.register.subhead}
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Registration Form or Confirmation Pass */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="bg-white border border-[#173E30]/20 rounded-lg p-8 sm:p-10">
                <div className="flex items-center gap-3 text-[#173E30]">
                  <CheckCircle2 className="w-8 h-8 text-[#E9783E]" />
                  <h2 className="font-display text-4xl font-bold text-[#102B22]">
                    {t.register.successTitle}
                  </h2>
                </div>
                <p className="mt-3 text-sm sm:text-base text-[#102B22]/80">
                  {t.register.successBody}
                </p>

                <div className="mt-8 p-6 bg-[#102B22] text-white rounded-lg">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                    {t.register.regIdLabel}
                  </p>
                  <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold text-[#E9783E] tracking-wider">
                    {submitted.id}
                  </p>

                  <dl className="mt-6 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <dt className="text-xs font-mono text-[#A8B99C]">Name</dt>
                      <dd className="mt-1 font-medium">{submitted.fullName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-mono text-[#A8B99C]">Category</dt>
                      <dd className="mt-1 font-mono font-semibold">{submitted.category}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-mono text-[#A8B99C]">Jersey</dt>
                      <dd className="mt-1 font-mono font-semibold">{submitted.jerseySize}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-mono text-[#A8B99C]">Status</dt>
                      <dd className="mt-1 text-xs font-mono text-[#E9783E]">
                        {statusLabel(submitted.paymentStatus)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setFullName('');
                    setEmail('');
                    setWhatsapp('');
                    setDob('');
                    setAddress('');
                    setEmergencyContact('');
                    setProofData('');
                    setProofName('');
                  }}
                  className="mt-6 px-5 py-3 bg-[#173E30] text-white text-sm font-semibold rounded-md cursor-pointer"
                >
                  {t.register.registerAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-[#173E30]/15 rounded-lg p-6 sm:p-10 space-y-8">
                {/* 01 Category */}
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                    {t.register.selectCategory}
                  </h2>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['5K', '2K'] as const).map((cat) => {
                      const active = category === cat;
                      const fee = cat === '5K' ? 150000 : 100000;
                      const don = cat === '5K' ? 50000 : 25000;
                      const avail = cat === '5K' ? summary.quota5k - summary.count5k : summary.quota2k - summary.count2k;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`p-5 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#173E30] text-white border-[#173E30]'
                              : 'bg-[#F7F5EC] text-[#102B22] border-[#173E30]/20 hover:border-[#173E30]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display text-3xl font-bold">
                              {cat === '5K' ? 'GREEN RUN 5K' : 'GREEN WALK 2K'}
                            </span>
                            <span className={`font-mono text-xs tabular-nums ${active ? 'text-[#A8B99C]' : 'text-[#173E30]/65'}`}>
                              {Math.max(0, avail)} left
                            </span>
                          </div>
                          <div className="mt-3 font-mono text-lg font-semibold tabular-nums">
                            {formatIDR(fee)}
                          </div>
                          <div className={`mt-1 text-xs ${active ? 'text-[#A8B99C]' : 'text-[#173E30]/70'}`}>
                            {t.event.donPart}: {formatIDR(don)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 02 Participant Info */}
                <div className="pt-6 border-t border-[#173E30]/12">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                    {t.register.participantInfo}
                  </h2>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.fullName} *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.email} *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.whatsapp} *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="08xxxxxxxxxx"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm font-mono focus:outline-none focus:border-[#173E30]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.dob} *
                      </label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm font-mono focus:outline-none focus:border-[#173E30]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.gender} *
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                      >
                        {t.register.genderOptions.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.address} *
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.jerseySize} *
                      </label>
                      <div className="grid grid-cols-6 gap-1.5">
                        {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setJerseySize(sz)}
                            className={`py-2 text-xs font-mono font-semibold rounded border cursor-pointer ${
                              jerseySize === sz
                                ? 'bg-[#173E30] text-white border-[#173E30]'
                                : 'bg-[#F7F5EC] text-[#102B22] border-[#173E30]/20'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                        {t.register.emergencyContact} *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Name · 08xxxxxxxxxx"
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                      />
                    </div>
                  </div>
                </div>

                {/* 03 Payment */}
                <div className="pt-6 border-t border-[#173E30]/12">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                    {t.register.paymentSection}
                  </h2>

                  <div className="mt-4 p-5 bg-[#F7F5EC] border border-[#173E30]/15 rounded-md text-sm">
                    <p className="font-semibold text-[#102B22]">{t.register.paymentInstructionsTitle}</p>
                    <p className="mt-1.5 text-[#102B22]/80 leading-relaxed">{t.register.paymentInstructionsBody}</p>
                    <p className="mt-3 font-mono text-base font-bold text-[#E9783E] tabular-nums">
                      Total: {formatIDR(category === '5K' ? 150000 : 100000)}
                    </p>
                  </div>

                  <div className="mt-5">
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-2">
                      {t.register.uploadProof} *
                    </label>
                    <label className="flex items-center justify-between px-4 py-3.5 bg-[#F7F5EC] border border-dashed border-[#173E30]/35 rounded-md cursor-pointer hover:border-[#173E30]">
                      <span className="text-sm text-[#102B22]/80 truncate">
                        {proofName || (lang === 'id' ? 'Pilih berkas bukti transfer...' : 'Select transfer receipt file...')}
                      </span>
                      <Upload className="w-4 h-4 text-[#173E30] shrink-0 ml-3" />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-sm rounded-md">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-[#E9783E] hover:bg-[#d8672e] disabled:opacity-60 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
                >
                  {submitting ? t.register.submitting : t.register.submitBtn}
                </button>
              </form>
            )}
          </div>

          {/* Sidebar: Registration Status Lookup */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#173E30]/15 rounded-lg p-6">
              <h3 className="font-display text-2xl font-bold text-[#102B22]">
                {t.register.lookupTitle}
              </h3>
              <p className="mt-2 text-xs text-[#102B22]/75 leading-relaxed">
                {t.register.lookupDesc}
              </p>

              <form onSubmit={handleLookup} className="mt-5 space-y-3">
                <input
                  type="text"
                  required
                  placeholder={t.register.lookupCode}
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-xs font-mono focus:outline-none focus:border-[#173E30]"
                />
                <input
                  type="email"
                  required
                  placeholder={t.register.lookupEmail}
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-xs focus:outline-none focus:border-[#173E30]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="w-full py-2.5 bg-[#173E30] hover:bg-[#102B22] text-white text-xs font-semibold rounded-md inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{t.register.lookupBtn}</span>
                </button>
              </form>

              {lookupError && (
                <p className="mt-3 text-xs text-red-700">{lookupError}</p>
              )}

              {lookupResult && (
                <div className="mt-4 p-4 bg-[#F7F5EC] border border-[#173E30]/15 rounded-md text-xs space-y-1.5">
                  <p className="font-mono font-bold text-[#102B22]">{lookupResult.id}</p>
                  <p className="font-semibold">{lookupResult.full_name} · {lookupResult.category}</p>
                  <p className="font-mono text-[#E9783E] font-semibold">
                    {statusLabel(lookupResult.payment_status)}
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
