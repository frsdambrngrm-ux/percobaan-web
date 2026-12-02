import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  Newspaper,
  Image as ImageIcon,
  HeartHandshake,
  LogOut,
  Check,
  X,
  Download,
  Plus,
  Trash2,
  Eye,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AdminDonation,
  AdminRegistration,
  AgendaItem,
  Article,
  GalleryItem,
  Speaker,
  TransparencyReport,
  formatIDR,
} from '../types';

type AdminTab = 'overview' | 'participants' | 'agenda' | 'news' | 'gallery' | 'donations';

export function AdminDashboardPage() {
  const { summary, refreshSummary, navigate } = useApp();

  const [authMode, setAuthMode] = useState<'loading' | 'setup_required' | 'env_configured' | 'claimed'>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [donations, setDonations] = useState<AdminDonation[]>([]);
  const [reports, setReports] = useState<TransparencyReport[]>([]);
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | '5K' | '2K'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'pending' | 'verified' | 'rejected'>('ALL');
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [proofPreviewTitle, setProofPreviewTitle] = useState('');

  // Form states for Agenda
  const [agendaForm, setAgendaForm] = useState({
    id: 0,
    timeRange: '',
    titleEn: '',
    titleId: '',
    descriptionEn: '',
    descriptionId: '',
    stage: 'Main Stage — Parkir Timur GBK',
    speakerId: '',
    sortOrder: 1,
    isPublished: true,
  });

  // Form states for Speakers
  const [speakerForm, setSpeakerForm] = useState({
    id: 0,
    name: '',
    roleEn: '',
    roleId: '',
    organization: '',
    bioEn: '',
    bioId: '',
    photoUrl: '/media/rainforest-leuser.jpg',
    sortOrder: 1,
  });

  // Form states for Articles
  const [articleForm, setArticleForm] = useState({
    id: 0,
    titleEn: '',
    titleId: '',
    summaryEn: '',
    summaryId: '',
    category: 'karhutla' as 'karhutla' | 'conservation' | 'official',
    publisher: '',
    publishedDate: new Date().toISOString().slice(0, 10),
    imageUrl: '/media/nasa-borneo-sumatra-fires.jpg',
    imageCredit: '',
    sourceUrl: 'https://www.bnpb.go.id/',
    isFeatured: false,
    isPublished: true,
  });

  // Form states for Gallery
  const [galleryForm, setGalleryForm] = useState({
    titleEn: '',
    titleId: '',
    category: 'preparation' as GalleryItem['category'],
    mediaType: 'image' as 'image' | 'video',
    mediaUrl: '/media/gbk-stadium.jpg',
    credit: '',
    captionEn: '',
    captionId: '',
  });

  // Form states for Transparency Report
  const [reportForm, setReportForm] = useState({
    periodLabel: '',
    fundsReceived: 0,
    expensesAmount: 0,
    distributedAmount: 0,
    partnerName: '',
    notesEn: '',
    notesId: '',
    docReference: '',
  });

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => setAuthMode(d.mode || 'claimed'))
      .catch(() => setAuthMode('claimed'));
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      if (!token) throw new Error('Not authenticated');
      const headers = new Headers(options.headers || {});
      headers.set('Authorization', `Bearer ${token}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        setToken(null);
        throw new Error('Session expired');
      }
      return res;
    },
    [token]
  );

  const loadAllAdminData = useCallback(async () => {
    if (!token) return;
    try {
      const [regRes, donRes, agRes, artRes, galRes] = await Promise.all([
        authFetch('/api/admin/registrations'),
        authFetch('/api/admin/donations'),
        authFetch('/api/admin/agenda'),
        authFetch('/api/admin/articles'),
        authFetch('/api/admin/gallery'),
      ]);
      if (regRes.ok) setRegistrations(await regRes.json());
      if (donRes.ok) {
        const d = await donRes.json();
        setDonations(d.donations || []);
        setReports(d.reports || []);
      }
      if (agRes.ok) {
        const a = await agRes.json();
        setAgenda(a.items || []);
        setSpeakers(a.speakers || []);
      }
      if (artRes.ok) setArticles(await artRes.json());
      if (galRes.ok) setGallery(await galRes.json());
      await refreshSummary();
    } catch {
      // Handled via token reset on 401
    }
  }, [token, authFetch, refreshSummary]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authMode === 'setup_required' && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const endpoint = authMode === 'setup_required' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
      } else {
        setToken(data.token);
        setPassword('');
        setConfirmPassword('');
      }
    } catch {
      setAuthError('Network error');
    } finally {
      setAuthBusy(false);
    }
  };

  const viewProof = async (filename: string, title: string) => {
    try {
      const res = await authFetch(`/api/admin/uploads/${encodeURIComponent(filename)}`);
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setProofPreviewTitle(title);
      setProofPreviewUrl(url);
    } catch {
      // Ignore
    }
  };

  const closeProofModal = () => {
    if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    setProofPreviewUrl(null);
  };

  const updateRegStatus = async (id: string, status: 'pending' | 'verified' | 'rejected') => {
    await authFetch(`/api/admin/registrations/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadAllAdminData();
  };

  const updateDonationStatus = async (id: string, status: 'pending' | 'verified' | 'rejected') => {
    await authFetch(`/api/admin/donations/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadAllAdminData();
  };

  const exportCsv = () => {
    const headers = ['ID', 'Category', 'Full Name', 'Email', 'WhatsApp', 'Jersey', 'Fee', 'Donation', 'Status', 'Created At'];
    const rows = registrations.map((r) => [
      r.id,
      r.category,
      `"${r.full_name.replace(/"/g, '""')}"`,
      r.email,
      r.whatsapp,
      r.jersey_size,
      r.registration_fee,
      r.donation_contribution,
      r.payment_status,
      r.created_at,
    ]);
    const csv = [headers.join(','), ...rows.map((x) => x.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `green-steps-2027-participants-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePublicImageUpload = async (file: File, onUrl: (url: string) => void) => {
    if (file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await authFetch('/api/admin/upload-public', {
        method: 'POST',
        body: JSON.stringify({ fileName: file.name, dataUrl: String(reader.result || '') }),
      });
      if (res.ok) {
        const d = await res.json();
        onUrl(d.url);
      }
    };
    reader.readAsDataURL(file);
  };

  // Login / First-run setup gate
  if (!token) {
    return (
      <div className="pt-24 pb-20 min-h-screen bg-[#F7F5EC] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white border border-[#173E30]/15 rounded-lg p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#E9783E]">
            GREEN STEPS 2027 · ADMIN CONSOLE
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#102B22]">
            {authMode === 'setup_required' ? 'Set Up Admin Access' : 'Administrator Sign In'}
          </h1>
          <p className="mt-2 text-sm text-[#102B22]/75">
            {authMode === 'setup_required'
              ? 'Create your administrator password once to secure participant records, donations, and event publishing.'
              : 'Enter the administrator passcode to manage registrations, agenda, speakers, news, and donations.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={authMode === 'setup_required' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
              />
            </div>

            {authMode === 'setup_required' && (
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#173E30]/80 mb-1.5">
                  Confirm Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5EC] border border-[#173E30]/20 rounded-md text-sm focus:outline-none focus:border-[#173E30]"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-md">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy || authMode === 'loading'}
              className="w-full py-3 bg-[#173E30] hover:bg-[#102B22] text-white font-semibold text-sm rounded-md cursor-pointer"
            >
              {authMode === 'setup_required' ? 'Claim Admin Access' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-5 text-xs font-mono text-[#173E30]/70 hover:text-[#102B22] cursor-pointer"
          >
            ← Return to Public Site
          </button>
        </div>
      </div>
    );
  }

  const filteredRegistrations = registrations.filter((r) => {
    const matchCat = catFilter === 'ALL' || r.category === catFilter;
    const matchStatus = statusFilter === 'ALL' || r.payment_status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchQuery =
      !q ||
      r.full_name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q);
    return matchCat && matchStatus && matchQuery;
  });

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'participants', label: 'Participants', icon: Users },
    { id: 'agenda', label: 'Agenda & Speakers', icon: CalendarClock },
    { id: 'news', label: 'Forest Watch News', icon: Newspaper },
    { id: 'gallery', label: 'Memory Lane Gallery', icon: ImageIcon },
    { id: 'donations', label: 'Donations & Ledger', icon: HeartHandshake },
  ];

  return (
    <div className="pt-16 min-h-screen bg-[#F7F5EC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#102B22] text-[#F7F5EC] shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#A8B99C] px-2">
            Admin Console
          </p>
          <nav className="mt-4 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active ? 'bg-[#E9783E] text-white' : 'text-[#F7F5EC]/80 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setToken(null)}
          className="hidden lg:flex items-center gap-2 px-3 py-2.5 text-xs font-mono text-[#A8B99C] hover:text-white cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#173E30]/12">
          <div>
            <p className="font-mono text-xs text-[#173E30]/60">
              GREEN STEPS 2027 / Admin / {navItems.find((n) => n.id === activeTab)?.label}
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold text-[#102B22]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          {activeTab === 'participants' && (
            <button
              type="button"
              onClick={exportCsv}
              className="px-4 py-2 bg-[#173E30] text-white text-xs font-semibold rounded-md inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white border border-[#173E30]/12 rounded-lg p-5">
                <p className="text-xs font-mono text-[#173E30]/65">Total Registrations</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#102B22] tabular-nums">
                  {summary.totalRegistrations}
                </p>
                <p className="mt-1 text-xs font-mono text-[#173E30]/60 tabular-nums">
                  5K: {summary.count5k}/300 · 2K: {summary.count2k}/200
                </p>
              </div>
              <div className="bg-white border border-[#173E30]/12 rounded-lg p-5">
                <p className="text-xs font-mono text-[#173E30]/65">Verified Payments</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#173E30] tabular-nums">
                  {summary.verifiedRegistrations}
                </p>
                <p className="mt-1 text-xs font-mono text-[#173E30]/60 tabular-nums">
                  {formatIDR(summary.verifiedRegDonations)} forest allocation
                </p>
              </div>
              <div className="bg-white border border-[#173E30]/12 rounded-lg p-5">
                <p className="text-xs font-mono text-[#173E30]/65">Verified Donations</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#E9783E] tabular-nums">
                  {summary.verifiedDonationsCount}
                </p>
                <p className="mt-1 text-xs font-mono text-[#173E30]/60 tabular-nums">
                  {formatIDR(summary.verifiedVoluntaryDonations)} voluntary
                </p>
              </div>
              <div className="bg-white border border-[#173E30]/12 rounded-lg p-5">
                <p className="text-xs font-mono text-[#173E30]/65">Verified Progress</p>
                <p className="mt-2 font-display text-4xl font-bold text-[#102B22] tabular-nums">
                  {formatIDR(summary.verifiedTotal)}
                </p>
                <p className="mt-1 text-xs font-mono text-[#173E30]/60 tabular-nums">
                  Target: {formatIDR(summary.targetAmount)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PARTICIPANTS */}
        {activeTab === 'participants' && (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                placeholder="Search by ID, name, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3.5 py-2 bg-white border border-[#173E30]/20 rounded-md text-xs w-64"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'ALL' | '5K' | '2K')}
                className="px-3 py-2 bg-white border border-[#173E30]/20 rounded-md text-xs"
              >
                <option value="ALL">All Categories</option>
                <option value="5K">5K</option>
                <option value="2K">2K</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'pending' | 'verified' | 'rejected')}
                className="px-3 py-2 bg-white border border-[#173E30]/20 rounded-md text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="bg-white border border-[#173E30]/12 rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F5EC] border-b border-[#173E30]/12 font-mono text-[#173E30]/75">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Participant</th>
                    <th className="py-3 px-4">Cat / Size</th>
                    <th className="py-3 px-4">Proof</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#173E30]/10">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#102B22]/60">
                        No participant registrations match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((reg) => (
                      <tr key={reg.id} className="hover:bg-[#F7F5EC]/50">
                        <td className="py-3 px-4 font-mono font-semibold">{reg.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#102B22]">{reg.full_name}</div>
                          <div className="text-[#102B22]/65">{reg.email} · {reg.whatsapp}</div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {reg.category} · {reg.jersey_size}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => viewProof(reg.payment_proof_file, `${reg.id} — ${reg.full_name}`)}
                            className="inline-flex items-center gap-1 text-[#173E30] underline cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono uppercase">
                          <span
                            className={
                              reg.payment_status === 'verified'
                                ? 'text-emerald-700 font-semibold'
                                : reg.payment_status === 'rejected'
                                ? 'text-red-700 font-semibold'
                                : 'text-amber-700 font-semibold'
                            }
                          >
                            {reg.payment_status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => updateRegStatus(reg.id, 'verified')}
                            className="px-2.5 py-1 bg-[#173E30] text-white rounded cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => updateRegStatus(reg.id, 'rejected')}
                            className="px-2.5 py-1 bg-red-600 text-white rounded cursor-pointer inline-flex items-center gap-1"
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: AGENDA & SPEAKERS */}
        {activeTab === 'agenda' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Agenda CRUD */}
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = {
                    ...agendaForm,
                    speakerId: agendaForm.speakerId ? Number(agendaForm.speakerId) : null,
                  };
                  if (agendaForm.id) {
                    await authFetch(`/api/admin/agenda/${agendaForm.id}`, {
                      method: 'PUT',
                      body: JSON.stringify(payload),
                    });
                  } else {
                    await authFetch('/api/admin/agenda', {
                      method: 'POST',
                      body: JSON.stringify(payload),
                    });
                  }
                  setAgendaForm({
                    id: 0,
                    timeRange: '',
                    titleEn: '',
                    titleId: '',
                    descriptionEn: '',
                    descriptionId: '',
                    stage: 'Main Stage — Parkir Timur GBK',
                    speakerId: '',
                    sortOrder: agenda.length + 1,
                    isPublished: true,
                  });
                  await loadAllAdminData();
                }}
                className="bg-white border border-[#173E30]/12 rounded-lg p-6 space-y-3"
              >
                <h2 className="font-display text-2xl font-bold text-[#102B22]">
                  {agendaForm.id ? 'Edit Agenda Item' : 'Add Agenda Item'}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Time (e.g. 08.15 – 09.00 WIB)"
                    value={agendaForm.timeRange}
                    onChange={(e) => setAgendaForm({ ...agendaForm, timeRange: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                  <input
                    required
                    placeholder="Stage / Location"
                    value={agendaForm.stage}
                    onChange={(e) => setAgendaForm({ ...agendaForm, stage: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                </div>
                <input
                  required
                  placeholder="Title (English)"
                  value={agendaForm.titleEn}
                  onChange={(e) => setAgendaForm({ ...agendaForm, titleEn: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  required
                  placeholder="Title (Indonesian)"
                  value={agendaForm.titleId}
                  onChange={(e) => setAgendaForm({ ...agendaForm, titleId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Description (English)"
                  value={agendaForm.descriptionEn}
                  onChange={(e) => setAgendaForm({ ...agendaForm, descriptionEn: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Description (Indonesian)"
                  value={agendaForm.descriptionId}
                  onChange={(e) => setAgendaForm({ ...agendaForm, descriptionId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <div className="grid grid-cols-3 gap-3 items-center">
                  <select
                    value={agendaForm.speakerId}
                    onChange={(e) => setAgendaForm({ ...agendaForm, speakerId: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  >
                    <option value="">No Speaker</option>
                    {speakers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={agendaForm.sortOrder}
                    onChange={(e) => setAgendaForm({ ...agendaForm, sortOrder: Number(e.target.value) })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                    placeholder="Order"
                  />
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={agendaForm.isPublished}
                      onChange={(e) => setAgendaForm({ ...agendaForm, isPublished: e.target.checked })}
                    />
                    Published
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="px-4 py-2 bg-[#E9783E] text-white text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> {agendaForm.id ? 'Update Agenda' : 'Add Agenda'}
                  </button>
                  {agendaForm.id > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setAgendaForm({
                          id: 0, timeRange: '', titleEn: '', titleId: '', descriptionEn: '', descriptionId: '',
                          stage: 'Main Stage — Parkir Timur GBK', speakerId: '', sortOrder: 1, isPublished: true,
                        })
                      }
                      className="px-3 py-2 bg-[#F7F5EC] text-xs rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-[#173E30]/12 rounded-lg divide-y divide-[#173E30]/10">
                {agenda.map((item) => (
                  <div key={item.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-mono text-[#E9783E]">{item.time_range} · {item.is_published ? 'Published' : 'Draft'}</p>
                      <p className="font-semibold text-sm text-[#102B22] mt-0.5">{item.title_en}</p>
                      <p className="text-[#102B22]/65">{item.stage}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setAgendaForm({
                            id: item.id,
                            timeRange: item.time_range,
                            titleEn: item.title_en,
                            titleId: item.title_id,
                            descriptionEn: item.description_en,
                            descriptionId: item.description_id,
                            stage: item.stage,
                            speakerId: item.speaker_id ? String(item.speaker_id) : '',
                            sortOrder: item.sort_order,
                            isPublished: item.is_published === 1,
                          })
                        }
                        className="px-2.5 py-1 bg-[#F7F5EC] rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/agenda/${item.id}`, { method: 'DELETE' });
                          await loadAllAdminData();
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Speakers CRUD */}
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (speakerForm.id) {
                    await authFetch(`/api/admin/speakers/${speakerForm.id}`, {
                      method: 'PUT',
                      body: JSON.stringify(speakerForm),
                    });
                  } else {
                    await authFetch('/api/admin/speakers', {
                      method: 'POST',
                      body: JSON.stringify(speakerForm),
                    });
                  }
                  setSpeakerForm({
                    id: 0, name: '', roleEn: '', roleId: '', organization: '',
                    bioEn: '', bioId: '', photoUrl: '/media/rainforest-leuser.jpg', sortOrder: speakers.length + 1,
                  });
                  await loadAllAdminData();
                }}
                className="bg-white border border-[#173E30]/12 rounded-lg p-6 space-y-3"
              >
                <h2 className="font-display text-2xl font-bold text-[#102B22]">
                  {speakerForm.id ? 'Edit Speaker' : 'Add Speaker'}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Speaker Name"
                    value={speakerForm.name}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, name: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                  <input
                    required
                    placeholder="Organization"
                    value={speakerForm.organization}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, organization: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Role (English)"
                    value={speakerForm.roleEn}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, roleEn: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                  <input
                    required
                    placeholder="Role (Indonesian)"
                    value={speakerForm.roleId}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, roleId: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Bio (English)"
                  value={speakerForm.bioEn}
                  onChange={(e) => setSpeakerForm({ ...speakerForm, bioEn: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Bio (Indonesian)"
                  value={speakerForm.bioId}
                  onChange={(e) => setSpeakerForm({ ...speakerForm, bioId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <div className="flex items-center gap-3">
                  <input
                    placeholder="Photo URL"
                    value={speakerForm.photoUrl}
                    onChange={(e) => setSpeakerForm({ ...speakerForm, photoUrl: e.target.value })}
                    className="flex-1 px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                  />
                  <label className="px-3 py-2 bg-[#173E30] text-white text-xs rounded cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handlePublicImageUpload(f, (url) => setSpeakerForm({ ...speakerForm, photoUrl: url }));
                      }}
                    />
                  </label>
                </div>
                <button type="submit" className="px-4 py-2 bg-[#173E30] text-white text-xs font-semibold rounded cursor-pointer inline-flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> {speakerForm.id ? 'Update Speaker' : 'Add Speaker'}
                </button>
              </form>

              <div className="bg-white border border-[#173E30]/12 rounded-lg divide-y divide-[#173E30]/10">
                {speakers.map((sp) => (
                  <div key={sp.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <img src={sp.photo_url} alt={sp.name} className="w-10 h-10 object-cover rounded" />
                      <div>
                        <p className="font-semibold text-sm text-[#102B22]">{sp.name}</p>
                        <p className="text-[#102B22]/65">{sp.role_en} · {sp.organization}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSpeakerForm({
                            id: sp.id,
                            name: sp.name,
                            roleEn: sp.role_en,
                            roleId: sp.role_id,
                            organization: sp.organization,
                            bioEn: sp.bio_en,
                            bioId: sp.bio_id,
                            photoUrl: sp.photo_url,
                            sortOrder: sp.sort_order,
                          })
                        }
                        className="px-2.5 py-1 bg-[#F7F5EC] rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/speakers/${sp.id}`, { method: 'DELETE' });
                          await loadAllAdminData();
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: NEWS */}
        {activeTab === 'news' && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (articleForm.id) {
                  await authFetch(`/api/admin/articles/${articleForm.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(articleForm),
                  });
                } else {
                  await authFetch('/api/admin/articles', {
                    method: 'POST',
                    body: JSON.stringify(articleForm),
                  });
                }
                setArticleForm({
                  id: 0, titleEn: '', titleId: '', summaryEn: '', summaryId: '',
                  category: 'karhutla', publisher: '', publishedDate: new Date().toISOString().slice(0, 10),
                  imageUrl: '/media/nasa-borneo-sumatra-fires.jpg', imageCredit: '', sourceUrl: 'https://www.bnpb.go.id/',
                  isFeatured: false, isPublished: true,
                });
                await loadAllAdminData();
              }}
              className="bg-white border border-[#173E30]/12 rounded-lg p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-[#102B22]">
                {articleForm.id ? 'Edit Forest Watch Article' : 'Publish Forest Watch Article'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Headline (English)"
                  value={articleForm.titleEn}
                  onChange={(e) => setArticleForm({ ...articleForm, titleEn: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  required
                  placeholder="Headline (Indonesian)"
                  value={articleForm.titleId}
                  onChange={(e) => setArticleForm({ ...articleForm, titleId: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Summary (English)"
                  value={articleForm.summaryEn}
                  onChange={(e) => setArticleForm({ ...articleForm, summaryEn: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Summary (Indonesian)"
                  value={articleForm.summaryId}
                  onChange={(e) => setArticleForm({ ...articleForm, summaryId: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  required
                  placeholder="Publisher (e.g. BNPB, BMKG, ANTARA)"
                  value={articleForm.publisher}
                  onChange={(e) => setArticleForm({ ...articleForm, publisher: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  type="date"
                  required
                  value={articleForm.publishedDate}
                  onChange={(e) => setArticleForm({ ...articleForm, publishedDate: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                />
                <input
                  required
                  placeholder="Original Article URL"
                  value={articleForm.sourceUrl}
                  onChange={(e) => setArticleForm({ ...articleForm, sourceUrl: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                />
                <input
                  required
                  placeholder="Image Credit"
                  value={articleForm.imageCredit}
                  onChange={(e) => setArticleForm({ ...articleForm, imageCredit: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <select
                  value={articleForm.category}
                  onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value as 'karhutla' | 'conservation' | 'official' })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded"
                >
                  <option value="karhutla">Karhutla</option>
                  <option value="official">Official Agency</option>
                  <option value="conservation">Conservation</option>
                </select>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={articleForm.isFeatured}
                    onChange={(e) => setArticleForm({ ...articleForm, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={articleForm.isPublished}
                    onChange={(e) => setArticleForm({ ...articleForm, isPublished: e.target.checked })}
                  />
                  Published
                </label>
                <button type="submit" className="px-4 py-2 bg-[#E9783E] text-white font-semibold rounded cursor-pointer">
                  {articleForm.id ? 'Update Article' : 'Publish Article'}
                </button>
              </div>
            </form>

            <div className="bg-white border border-[#173E30]/12 rounded-lg divide-y divide-[#173E30]/10">
              {articles.map((art) => (
                <div key={art.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-mono text-[#E9783E]">
                      {art.publisher} · {art.published_date} · {art.is_published ? 'Published' : 'Unpublished'}
                    </p>
                    <p className="font-semibold text-sm text-[#102B22] mt-0.5">{art.title_en}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setArticleForm({
                          id: art.id,
                          titleEn: art.title_en,
                          titleId: art.title_id,
                          summaryEn: art.summary_en,
                          summaryId: art.summary_id,
                          category: art.category,
                          publisher: art.publisher,
                          publishedDate: art.published_date,
                          imageUrl: art.image_url,
                          imageCredit: art.image_credit,
                          sourceUrl: art.source_url,
                          isFeatured: art.is_featured === 1,
                          isPublished: art.is_published === 1,
                        })
                      }
                      className="px-2.5 py-1 bg-[#F7F5EC] rounded cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/articles/${art.id}`, { method: 'DELETE' });
                        await loadAllAdminData();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: GALLERY */}
        {activeTab === 'gallery' && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await authFetch('/api/admin/gallery', {
                  method: 'POST',
                  body: JSON.stringify(galleryForm),
                });
                setGalleryForm({
                  titleEn: '', titleId: '', category: 'preparation', mediaType: 'image',
                  mediaUrl: '/media/gbk-stadium.jpg', credit: '', captionEn: '', captionId: '',
                });
                await loadAllAdminData();
              }}
              className="bg-white border border-[#173E30]/12 rounded-lg p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-bold text-[#102B22]">Add Memory Lane Item</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Title (English)"
                  value={galleryForm.titleEn}
                  onChange={(e) => setGalleryForm({ ...galleryForm, titleEn: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  required
                  placeholder="Title (Indonesian)"
                  value={galleryForm.titleId}
                  onChange={(e) => setGalleryForm({ ...galleryForm, titleId: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <select
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value as GalleryItem['category'] })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                >
                  <option value="preparation">Event Preparation</option>
                  <option value="community">Running Community</option>
                  <option value="environment">Environmental Activities</option>
                  <option value="tree_of_hope">Tree of Hope</option>
                  <option value="donation_wall">Donation Wall</option>
                  <option value="eco_market">Eco Market</option>
                  <option value="race_day">Race Day</option>
                </select>
                <input
                  required
                  placeholder="Photographer / Source Credit"
                  value={galleryForm.credit}
                  onChange={(e) => setGalleryForm({ ...galleryForm, credit: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  placeholder="Caption (English)"
                  value={galleryForm.captionEn}
                  onChange={(e) => setGalleryForm({ ...galleryForm, captionEn: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <input
                  placeholder="Caption (Indonesian)"
                  value={galleryForm.captionId}
                  onChange={(e) => setGalleryForm({ ...galleryForm, captionId: e.target.value })}
                  className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  required
                  placeholder="Media URL"
                  value={galleryForm.mediaUrl}
                  onChange={(e) => setGalleryForm({ ...galleryForm, mediaUrl: e.target.value })}
                  className="flex-1 px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                />
                <label className="px-3 py-2 bg-[#173E30] text-white text-xs rounded cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePublicImageUpload(f, (url) => setGalleryForm({ ...galleryForm, mediaUrl: url }));
                    }}
                  />
                </label>
                <button type="submit" className="px-4 py-2 bg-[#E9783E] text-white text-xs font-semibold rounded cursor-pointer">
                  Publish to Gallery
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((g) => (
                <div key={g.id} className="bg-white border border-[#173E30]/12 rounded-lg overflow-hidden text-xs">
                  <img src={g.media_url} alt={g.title_en} className="w-full h-36 object-cover" />
                  <div className="p-4 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] text-[#E9783E]">{g.category}</p>
                      <p className="font-semibold text-[#102B22]">{g.title_en}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                        await loadAllAdminData();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: DONATIONS & TRANSPARENCY */}
        {activeTab === 'donations' && (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#102B22] mb-4">
                Voluntary Donation Submissions
              </h2>
              <div className="bg-white border border-[#173E30]/12 rounded-lg overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F5EC] border-b border-[#173E30]/12 font-mono text-[#173E30]/75">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Donor</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Proof</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#173E30]/10">
                    {donations.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#102B22]/60">
                          No voluntary donations submitted yet.
                        </td>
                      </tr>
                    ) : (
                      donations.map((don) => (
                        <tr key={don.id}>
                          <td className="py-3 px-4 font-mono font-semibold">{don.id}</td>
                          <td className="py-3 px-4">
                            <div className="font-semibold">{don.donor_name}</div>
                            <div className="text-[#102B22]/65">{don.email}</div>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold tabular-nums">{formatIDR(don.amount)}</td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => viewProof(don.payment_proof_file, `${don.id} — ${don.donor_name}`)}
                              className="inline-flex items-center gap-1 text-[#173E30] underline cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>
                          </td>
                          <td className="py-3 px-4 font-mono uppercase">{don.status}</td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => updateDonationStatus(don.id, 'verified')}
                              className="px-2.5 py-1 bg-[#173E30] text-white rounded cursor-pointer"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => updateDonationStatus(don.id, 'rejected')}
                              className="px-2.5 py-1 bg-red-600 text-white rounded cursor-pointer"
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transparency Report Form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await authFetch('/api/admin/transparency', {
                    method: 'POST',
                    body: JSON.stringify(reportForm),
                  });
                  setReportForm({
                    periodLabel: '', fundsReceived: 0, expensesAmount: 0, distributedAmount: 0,
                    partnerName: '', notesEn: '', notesId: '', docReference: '',
                  });
                  await loadAllAdminData();
                }}
                className="bg-white border border-[#173E30]/12 rounded-lg p-6 space-y-3"
              >
                <h2 className="font-display text-2xl font-bold text-[#102B22]">
                  Publish Transparency Ledger Record
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Period (e.g. Q2 2027 Disbursement)"
                    value={reportForm.periodLabel}
                    onChange={(e) => setReportForm({ ...reportForm, periodLabel: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                  <input
                    required
                    placeholder="Recipient Partner Name"
                    value={reportForm.partnerName}
                    onChange={(e) => setReportForm({ ...reportForm, partnerName: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Funds Received (IDR)"
                    value={reportForm.fundsReceived}
                    onChange={(e) => setReportForm({ ...reportForm, fundsReceived: Number(e.target.value) })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                  />
                  <input
                    type="number"
                    placeholder="Expenses (IDR)"
                    value={reportForm.expensesAmount}
                    onChange={(e) => setReportForm({ ...reportForm, expensesAmount: Number(e.target.value) })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                  />
                  <input
                    type="number"
                    placeholder="Distributed (IDR)"
                    value={reportForm.distributedAmount}
                    onChange={(e) => setReportForm({ ...reportForm, distributedAmount: Number(e.target.value) })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs font-mono"
                  />
                  <input
                    placeholder="Document Reference"
                    value={reportForm.docReference}
                    onChange={(e) => setReportForm({ ...reportForm, docReference: e.target.value })}
                    className="px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Notes (English)"
                  value={reportForm.notesEn}
                  onChange={(e) => setReportForm({ ...reportForm, notesEn: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Notes (Indonesian)"
                  value={reportForm.notesId}
                  onChange={(e) => setReportForm({ ...reportForm, notesId: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F7F5EC] border border-[#173E30]/20 rounded text-xs"
                />
                <button type="submit" className="px-4 py-2 bg-[#173E30] text-white text-xs font-semibold rounded cursor-pointer">
                  Publish Record
                </button>
              </form>

              <div className="space-y-3">
                {reports.map((rep) => (
                  <div key={rep.id} className="bg-white border border-[#173E30]/12 rounded-lg p-4 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-mono text-[#E9783E]">{rep.period_label} · {rep.partner_name}</p>
                      <p className="mt-1 font-mono font-bold">
                        Received: {formatIDR(rep.funds_received)} · Distributed: {formatIDR(rep.distributed_amount)}
                      </p>
                      <p className="mt-1 text-[#102B22]/75">{rep.notes_en}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/transparency/${rep.id}`, { method: 'DELETE' });
                        await loadAllAdminData();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Protected Proof Lightbox */}
      {proofPreviewUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
          onClick={closeProofModal}
        >
          <div className="bg-white rounded-lg p-4 max-w-xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b">
              <p className="font-mono text-xs font-bold text-[#102B22]">{proofPreviewTitle}</p>
              <button type="button" onClick={closeProofModal} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <img src={proofPreviewUrl} alt={proofPreviewTitle} className="mt-3 max-h-[70vh] mx-auto object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
