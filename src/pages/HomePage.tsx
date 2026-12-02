import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Volume2, VolumeX, ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { Article, formatIDR } from '../types';
import { CountdownBar } from '../components/CountdownBar';
import { MediaFrame } from '../components/MediaFrame';

export function HomePage() {
  const { lang, navigate, summary } = useApp();
  const t = getT(lang);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    fetch('/api/articles')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Article[]) => setArticles(data.slice(0, 3)))
      .catch(() => setArticles([]));

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);

    if (videoRef.current) {
      videoRef.current.muted = !next;
    }

    // Gentle synthesized ambient rainforest wind soundscape via Web Audio API
    try {
      if (next) {
        if (!audioCtxRef.current) {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          const ctx = new Ctx();
          const bufferSize = ctx.sampleRate * 3;
          const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          let lastOut = 0;
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = output[i];
          }
          const whiteNoise = ctx.createBufferSource();
          whiteNoise.buffer = noiseBuffer;
          whiteNoise.loop = true;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 420;

          const gain = ctx.createGain();
          gain.gain.value = 0.08;

          whiteNoise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          whiteNoise.start(0);

          audioCtxRef.current = ctx;
          gainRef.current = gain;
        } else {
          if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume().catch(() => {});
          }
          if (gainRef.current) gainRef.current.gain.value = 0.08;
        }
      } else if (gainRef.current) {
        gainRef.current.gain.value = 0;
      }
    } catch {
      // Ignore Web Audio restrictions if unavailable
    }
  };

  const progressPct = Math.min(100, Math.round((summary.verifiedTotal / summary.targetAmount) * 100));

  return (
    <div>
      {/* 01. CINEMATIC FULL-SCREEN VIDEO HERO */}
      <section className="relative min-h-[92vh] flex items-end bg-[#102B22] text-white overflow-hidden pt-20 pb-14 sm:pb-20">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          poster="/media/rainforest-leuser.jpg"
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        >
          <source src="/media/hero-runners.webm" type="video/webm" />
        </video>

        {/* Measured multi-stop dark contrast scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#102B22] via-[#102B22]/60 to-[#102B22]/45"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8"
            >
              <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                {t.home.heroKicker}
              </p>
              <h1 className="mt-3 font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[0.92] text-white">
                {t.home.heroTitle}
                <span className="block text-[#A8B99C] mt-1">{t.home.heroSubtitle}</span>
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-[#F7F5EC]/90 max-w-xl font-medium">
                {t.home.heroTagline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-mono text-[#A8B99C]">
                <span>25 APRIL 2027</span>
                <span aria-hidden="true">·</span>
                <span>PARKIR TIMUR SENAYAN — GBK</span>
                <span aria-hidden="true">·</span>
                <span>JAKARTA, INDONESIA</span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="px-6 py-3.5 bg-[#E9783E] hover:bg-[#d8672e] text-white font-semibold text-sm rounded-md transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.home.heroCtaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-medium text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.home.heroCtaSecondary}
                </button>
              </div>
            </motion.div>

            {/* Video Playback & Sound Controls + Source Attribution */}
            <div className="lg:col-span-4 flex flex-col lg:items-end justify-end gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#102B22]/80 hover:bg-[#173E30] border border-white/20 rounded-md text-xs font-mono text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? t.home.videoPause : t.home.videoPlay}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#102B22]/80 hover:bg-[#173E30] border border-white/20 rounded-md text-xs font-mono text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[#E9783E]" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundOn ? t.home.soundOn : t.home.soundOff}</span>
                </button>
              </div>
              <p className="text-[11px] font-mono text-white/50 lg:text-right">
                Footage: Husky / Wikimedia Commons (CC BY 4.0) · Poster: Ganjarmustika1904
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02. LIVE COUNTDOWN */}
      <CountdownBar />

      {/* 03. INTRODUCTION: ONE RUN. ONE PURPOSE. */}
      <section className="py-20 sm:py-28 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
                {t.common.organizer}
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#102B22] tracking-tight leading-[0.98]">
                {t.home.introHeadline}
              </h2>
              <p className="mt-6 text-base sm:text-lg text-[#102B22]/80 leading-relaxed max-w-xl">
                {t.home.introBody}
              </p>
              <blockquote className="mt-8 py-5 border-y border-[#173E30]/20 text-lg sm:text-xl font-medium text-[#173E30] italic leading-relaxed">
                “{t.home.introQuote}”
              </blockquote>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src="/media/rainforest-leuser.jpg"
                alt="Tropical rainforest canopy of Gunung Leuser National Park, Aceh, Sumatra"
                credit="Ganjarmustika1904 / Wikimedia Commons (CC BY-SA 4.0)"
                caption={lang === 'id' ? 'Hutan Hujan Tropis Gunung Leuser, Aceh' : 'Gunung Leuser Tropical Rainforest Canopy, Aceh, Indonesia'}
                aspectClass="aspect-[4/3]"
                className="rounded-lg overflow-hidden"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 04. THREE PILLARS: SPORT · SOCIAL · ENVIRONMENTAL */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#173E30]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#173E30]/15">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/65">
                {t.home.pillarsLabel}
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.home.pillarsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="text-sm font-semibold text-[#173E30] hover:text-[#E9783E] inline-flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
            >
              <span>{t.home.heroCtaSecondary}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[#173E30]/12">
            {t.home.pillars.map((pillar) => (
              <div
                key={pillar.index}
                className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-baseline"
              >
                <div className="md:col-span-2 font-mono text-sm text-[#E9783E] font-semibold">
                  {pillar.index} · {pillar.name}
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22]">
                    {pillar.headline}
                  </h3>
                </div>
                <div className="md:col-span-6 text-base text-[#102B22]/75 leading-relaxed">
                  {pillar.body}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05. RACE PREVIEW: 5K & 2K */}
      <section className="py-20 sm:py-24 bg-[#173E30] text-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                {t.home.racePreviewLabel}
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
                {t.home.racePreviewTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/event')}
              className="text-sm font-semibold text-[#A8B99C] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.home.exploreRace}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* 5K Card */}
            <div className="bg-[#102B22] border border-white/12 rounded-lg p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#A8B99C]">
                  <span>06.45 – 07.45 WIB</span>
                  <span className="tabular-nums">{summary.quota5k - summary.count5k} / {summary.quota5k}</span>
                </div>
                <h3 className="mt-4 font-display text-4xl sm:text-5xl font-bold text-white">
                  {t.home.race5kTitle}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#F7F5EC]/80 leading-relaxed">
                  {t.home.race5kDesc}
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-white/12 text-sm">
                  <div>
                    <dt className="text-xs font-mono text-[#A8B99C]">{t.home.feeLabel}</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">Rp150,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#A8B99C]">{t.home.donationIncl}</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-[#E9783E] tabular-nums">Rp50,000</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="w-full py-3.5 bg-[#E9783E] hover:bg-[#d8672e] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
                >
                  {t.home.heroCtaPrimary} — 5K
                </button>
              </div>
            </div>

            {/* 2K Card */}
            <div className="bg-[#102B22] border border-white/12 rounded-lg p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#A8B99C]">
                  <span>06.45 – 07.45 WIB</span>
                  <span className="tabular-nums">{summary.quota2k - summary.count2k} / {summary.quota2k}</span>
                </div>
                <h3 className="mt-4 font-display text-4xl sm:text-5xl font-bold text-white">
                  {t.home.race2kTitle}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#F7F5EC]/80 leading-relaxed">
                  {t.home.race2kDesc}
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-white/12 text-sm">
                  <div>
                    <dt className="text-xs font-mono text-[#A8B99C]">{t.home.feeLabel}</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">Rp100,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#A8B99C]">{t.home.donationIncl}</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-[#E9783E] tabular-nums">Rp25,000</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="w-full py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm rounded-md transition-colors cursor-pointer"
                >
                  {t.home.heroCtaPrimary} — 2K
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06. FUNDRAISING PREVIEW & FOREST RECOVERY INITIATIVE */}
      <section className="py-20 sm:py-24 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
                {t.home.fundraisingLabel}
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.home.fundraisingTitle}
              </h2>
              <p className="mt-4 text-base text-[#102B22]/80 leading-relaxed">
                {t.home.fundraisingBody}
              </p>

              <div className="mt-8 p-6 bg-white border border-[#173E30]/12 rounded-lg">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#173E30]/70">
                    {t.common.verifiedLabel}
                  </span>
                  <span className="text-xs font-mono text-[#173E30]/60 tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-2 font-display text-4xl font-bold text-[#102B22] tabular-nums">
                  {formatIDR(summary.verifiedTotal)}
                </div>
                <div className="mt-1 text-xs font-mono text-[#173E30]/60 tabular-nums">
                  {t.common.projectedLabel}: {formatIDR(summary.targetAmount)}
                </div>
                <div className="mt-4 h-2.5 w-full bg-[#173E30]/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E9783E] transition-all duration-500"
                    style={{ width: `${Math.max(progressPct, summary.verifiedTotal > 0 ? 3 : 0)}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/donate')}
                  className="mt-6 w-full py-3 bg-[#173E30] hover:bg-[#102B22] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {t.home.donateNow}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {t.about.allocations.map((alloc) => (
                <div
                  key={alloc.percent}
                  className="p-6 bg-white border border-[#173E30]/12 rounded-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="font-display text-5xl font-bold text-[#E9783E] tabular-nums">
                      {alloc.percent}%
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-[#102B22]">
                      {alloc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#102B22]/75 leading-relaxed">
                      {alloc.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 07. EVENT ACTIVITIES */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#173E30]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
                  {t.home.activitiesLabel}
                </p>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                  {t.home.activitiesTitle}
                </h2>
              </div>

              <MediaFrame
                src="/media/gbk-stadium.jpg"
                alt="Gelora Bung Karno Complex in Senayan, Central Jakarta"
                credit="Gunawan Kartapranata / Wikimedia Commons (CC BY-SA 4.0)"
                aspectClass="aspect-[4/3]"
                className="mt-8 rounded-lg overflow-hidden"
              />
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {t.home.activities.map((act, idx) => (
                <div
                  key={act.title}
                  className="p-7 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-xs text-[#E9783E] font-semibold">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 font-display text-3xl font-bold text-[#102B22]">
                      {act.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#102B22]/80 leading-relaxed">
                      {act.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 08. LATEST STORIES FROM FOREST WATCH */}
      <section className="py-20 sm:py-24 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
                {t.home.storiesLabel}
              </p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.home.storiesTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/media')}
              className="text-sm font-semibold text-[#173E30] hover:text-[#E9783E] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.home.viewAllStories}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {articles.map((art) => (
              <article
                key={art.id}
                className="bg-white border border-[#173E30]/12 rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <MediaFrame
                    src={art.image_url}
                    alt={lang === 'id' ? art.title_id : art.title_en}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#173E30]/65">
                      <span>{art.publisher}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{art.published_date}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold text-[#102B22] leading-tight">
                      {lang === 'id' ? art.title_id : art.title_en}
                    </h3>
                    <p className="mt-3 text-sm text-[#102B22]/75 leading-relaxed line-clamp-3">
                      {lang === 'id' ? art.summary_id : art.summary_en}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-[#173E30]/55 truncate max-w-[65%]">
                    {art.image_credit}
                  </span>
                  <a
                    href={art.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#E9783E] hover:underline shrink-0"
                  >
                    <span>{t.common.readSource}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 09. FINAL EMOTIONAL CTA */}
      <section className="py-24 bg-[#102B22] text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[0.95]">
            {t.home.finalHeadline}
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#A8B99C] max-w-2xl mx-auto">
            {t.home.finalBody}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-[#E9783E] hover:bg-[#d8672e] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
            >
              {t.home.heroCtaPrimary}
            </button>
            <button
              type="button"
              onClick={() => navigate('/donate')}
              className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm rounded-md transition-colors cursor-pointer"
            >
              {t.home.donateNow}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
