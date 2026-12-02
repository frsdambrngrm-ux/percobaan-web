import React, { useEffect, useState } from 'react';
import { CheckCircle2, Upload, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { PublicDonation, TransparencyReport, formatIDR } from '../types';

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000, 1000000];

const PROSPECTIVE_PARTNERS = [
  { name: 'YIARI (Yayasan Inisiasi Alam Rehabilitasi Indonesia)', focus: 'Wildlife rescue, rehabilitation & habitat protection' },
  { name: 'WWF-Indonesia', focus: 'Rainforest conservation, biodiversity & fire mitigation' },
  { name: 'Borneo Orangutan Survival Foundation (BOSF)', focus: 'Bornean orangutan conservation & peatland habitat care' },
  { name: 'Yayasan KEHATI', focus: 'Indonesian biodiversity & community-led forest stewardship' },
  { name: 'LindungiHutan', focus: 'Transparent local tree-planting & coastal reforestation' },
];

export function DonationPage() {
  const { lang, summary, refreshSummary } = useApp();
  const t = getT(lang);

  const [wall, setWall] = useState<PublicDonation[]>([]);
  const [reports, setReports] = useState<TransparencyReport[]>([]);

  const [amount, setAmount] = useState<number>(100000);
  const [donorName, setDonorName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [proofName, setProofName] = useState('');
  const [proofData, setProofData] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successId, setSuccessId] = useState('');

  const loadPublicDonations = () => {
    fetch('/api/donations/public')
      .then((r) => (r.ok ? r.json() : { wall: [], reports: [] }))
      .then((d) => {
        setWall(d.wall || []);
        setReports(d.reports || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPublicDonations();
  }, []);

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
    setSuccessId('');
    if (!proofData) {
      setErrorMsg(lang === 'id' ? 'Mohon unggah bukti transfer donasi.' : 'Please upload donation transfer proof.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorName,
          email,
          amount,
          isAnonymous,
          message,
          paymentProofData: proofData,
          paymentProofName: proofName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Submission failed');
      } else {
        setSuccessId(data.id);
        setDonorName('');
        setEmail('');
        setMessage('');
        setProofData('');
        setProofName('');
        await refreshSummary();
        loadPublicDonations();
      }
    } catch {
      setErrorMsg('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.min(100, Math.round((summary.verifiedTotal / summary.targetAmount) * 100));

  return (
    <div className="pt-16">
      <section className="bg-[#102B22] text-[#F7F5EC] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
            {t.common.fundraisingTarget} · {t.common.organizer}
          </p>
          <h1 className="mt-3 font-display text-5xl sm:text-7xl font-extrabold tracking-tight leading-[0.94] text-white max-w-4xl">
            {t.donate.headline}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#F7F5EC]/80 max-w-2xl">
            {t.donate.subhead}
          </p>

          {/* Live Verified Progress Card */}
          <div className="mt-10 bg-[#173E30] border border-white/15 rounded-lg p-6 sm:p-8 max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                {t.donate.verifiedVsTarget}
              </span>
              <span className="font-mono text-sm text-[#E9783E] font-semibold tabular-nums">
                {progressPct}%
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-5xl sm:text-6xl font-extrabold text-white tabular-nums">
                {formatIDR(summary.verifiedTotal)}
              </span>
              <span className="font-mono text-sm text-[#A8B99C] tabular-nums">
                / {formatIDR(summary.targetAmount)}
              </span>
            </div>

            <div className="mt-4 h-3 w-full bg-[#102B22] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E9783E] transition-all duration-500"
                style={{ width: `${Math.max(progressPct, summary.verifiedTotal > 0 ? 3 : 0)}%` }}
              />
            </div>

            <div className="mt-5 pt-4 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-[#A8B99C]">
              <div>
                <span>Verified Race Contributions: </span>
                <strong className="text-white tabular-nums">{formatIDR(summary.verifiedRegDonations)}</strong>
              </div>
              <div>
                <span>Verified Voluntary Donations: </span>
                <strong className="text-white tabular-nums">{formatIDR(summary.verifiedVoluntaryDonations)}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Donation Form + Fundraising Projection */}
      <section className="py-16 sm:py-20 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Donation Form */}
          <div className="lg:col-span-7 bg-white border border-[#173E30]/15 rounded-lg p-6 sm:p-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102B22]">
              {t.donate.formTitle}
            </h2>

            {successId && (
              <div className="mt-5 p-4 bg-[#173E30]/10 border border-[#173E30]/25 rounded-md flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#173E30] shrink-0 mt-0.5" />
                <div className="text-sm text-[#102B22]">
                  <p className="font-mono font-bold">{successId}</p>
                  <p className="mt-1">{t.donate.donationSuccess}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-2">
                  {t.donate.presetLabel}
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {PRESET_AMOUNTS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(val)}
                      className={`px-3.5 py-2 text-xs font-mono font-semibold rounded-md border cursor-pointer tabular-nums ${
                        amount === val
                          ? 'bg-[#173E30] text-white border-[#173E30]'
                          : 'bg-[#F7F5EC] text-[#102B22] border-[#173E30]/20 hover:border-[#173E30]'
                      }`}
                    >
                      {formatIDR(val)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={10000}
                  step={5000}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm font-mono font-semibold tabular-nums focus:outline-none focus:border-[#173E30]"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  id="anon-toggle"
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-4 h-4 accent-[#173E30]"
                />
                <label htmlFor="anon-toggle" className="text-sm text-[#102B22] cursor-pointer">
                  {t.donate.anonymousLabel}
                </label>
              </div>

              {!isAnonymous && (
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                    {t.donate.donorName} *
                  </label>
                  <input
                    type="text"
                    required={!isAnonymous}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                  {t.donate.donorEmail} *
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
                  {t.donate.donorMessage}
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                  {t.register.uploadProof} *
                </label>
                <label className="flex items-center justify-between px-4 py-3.5 bg-[#F7F5EC] border border-dashed border-[#173E30]/35 rounded-md cursor-pointer hover:border-[#173E30]">
                  <span className="text-sm text-[#102B22]/80 truncate">
                    {proofName || (lang === 'id' ? 'Unggah bukti transfer donasi...' : 'Upload donation transfer receipt...')}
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

              {errorMsg && (
                <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded-md">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#E9783E] hover:bg-[#d8672e] disabled:opacity-60 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
              >
                {submitting ? '...' : t.donate.submitDonation}
              </button>
            </form>
          </div>

          {/* Fundraising Projection + Partners */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white border border-[#173E30]/15 rounded-lg p-6 sm:p-8">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                {t.donate.projectionTitle}
              </h3>
              <p className="mt-2 text-xs text-[#173E30]/75 leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-[#E9783E] shrink-0 mt-0.5" />
                <span>{t.donate.projectionNotice}</span>
              </p>

              <dl className="mt-5 divide-y divide-[#173E30]/12 border-t border-[#173E30]/12 text-sm">
                {t.donate.projectionRows.map((row) => (
                  <div key={row.label} className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-[#102B22]/80">{row.label}</dt>
                    <dd className="font-mono font-semibold text-[#102B22] tabular-nums shrink-0">
                      {formatIDR(row.amount)}
                    </dd>
                  </div>
                ))}
                <div className="pt-4 flex items-center justify-between font-bold text-base">
                  <dt className="text-[#102B22]">Projected Total</dt>
                  <dd className="font-mono text-[#E9783E] tabular-nums">Rp50,000,000</dd>
                </div>
              </dl>
            </div>

            {/* Potential Distribution Partners */}
            <div className="bg-white border border-[#173E30]/15 rounded-lg p-6 sm:p-8">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                {t.donate.partnersTitle}
              </h3>
              <p className="mt-2 text-xs text-[#173E30]/70 leading-relaxed">
                {t.donate.partnersDisclaimer}
              </p>
              <ul className="mt-5 divide-y divide-[#173E30]/12 border-t border-[#173E30]/12">
                {PROSPECTIVE_PARTNERS.map((p) => (
                  <li key={p.name} className="py-3">
                    <p className="text-sm font-semibold text-[#102B22]">{p.name}</p>
                    <p className="text-xs text-[#102B22]/70 mt-0.5">{p.focus}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Donation Wall + Transparency Ledger */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#173E30]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102B22]">
              {t.donate.wallTitle}
            </h2>
            {wall.length === 0 ? (
              <p className="mt-4 p-6 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg text-sm text-[#102B22]/75">
                {t.donate.wallEmpty}
              </p>
            ) : (
              <div className="mt-6 divide-y divide-[#173E30]/12 border-t border-[#173E30]/12">
                {wall.map((item) => (
                  <div key={item.id} className="py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-semibold text-sm text-[#102B22]">{item.display_name}</span>
                      <span className="font-mono text-sm font-bold text-[#E9783E] tabular-nums">
                        {formatIDR(item.amount)}
                      </span>
                    </div>
                    {item.message && (
                      <p className="mt-1.5 text-sm text-[#102B22]/75 italic">“{item.message}”</p>
                    )}
                    <p className="mt-1 font-mono text-[11px] text-[#173E30]/55 tabular-nums">
                      {item.id} · {item.created_at.slice(0, 10)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102B22]">
              {t.donate.transparencyTitle}
            </h2>
            {reports.length === 0 ? (
              <p className="mt-4 p-6 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg text-sm text-[#102B22]/75">
                {t.donate.transparencyEmpty}
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {reports.map((rep) => (
                  <div key={rep.id} className="p-5 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg">
                    <div className="flex items-center justify-between text-xs font-mono text-[#173E30]/70">
                      <span>{rep.period_label}</span>
                      <span>{rep.partner_name}</span>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <dt className="text-xs text-[#102B22]/65">Received</dt>
                        <dd className="font-mono font-bold tabular-nums">{formatIDR(rep.funds_received)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#102B22]/65">Expenses</dt>
                        <dd className="font-mono font-bold tabular-nums">{formatIDR(rep.expenses_amount)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#102B22]/65">Distributed</dt>
                        <dd className="font-mono font-bold text-[#E9783E] tabular-nums">{formatIDR(rep.distributed_amount)}</dd>
                      </div>
                    </dl>
                    {(rep.notes_en || rep.notes_id) && (
                      <p className="mt-3 text-xs text-[#102B22]/80">
                        {lang === 'id' ? rep.notes_id : rep.notes_en}
                      </p>
                    )}
                    {rep.doc_reference && (
                      <p className="mt-2 font-mono text-[11px] text-[#173E30]/65">
                        Ref: {rep.doc_reference}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
