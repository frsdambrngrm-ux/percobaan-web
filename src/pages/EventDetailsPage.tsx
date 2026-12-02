import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, ShieldCheck, Shirt, Award, BadgeCheck, ShoppingBag, FileCheck, Droplets, HeartPulse, Ambulance, Stethoscope } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { AgendaItem, Speaker } from '../types';
import { RouteMap } from '../components/RouteMap';
import { MediaFrame } from '../components/MediaFrame';

export function EventDetailsPage() {
  const { lang, navigate, summary } = useApp();
  const t = getT(lang);

  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [activeAgendaIdx, setActiveAgendaIdx] = useState<number>(0);

  useEffect(() => {
    fetch('/api/agenda')
      .then((r) => (r.ok ? r.json() : { items: [], speakers: [] }))
      .then((data) => {
        setAgenda(data.items || []);
        setSpeakers(data.speakers || []);
      })
      .catch(() => {});
  }, []);

  const packIcons = [Shirt, BadgeCheck, Award, ShoppingBag, FileCheck];
  const facilityIcons = [Droplets, HeartPulse, Ambulance, Stethoscope];

  return (
    <div className="pt-16">
      {/* Header */}
      <section className="bg-[#102B22] text-[#F7F5EC] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
            {t.common.dateShort} · {t.common.timeRange}
          </p>
          <h1 className="mt-3 font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[0.92] text-white">
            {t.event.headline}
          </h1>
          <p className="mt-5 text-lg text-[#F7F5EC]/85 max-w-3xl">
            {t.event.subhead}
          </p>
          <p className="mt-3 font-mono text-xs text-[#E9783E]">
            {t.event.dressCodeNote}
          </p>
        </div>
      </section>

      {/* Race Categories */}
      <section className="py-16 sm:py-20 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* 5K */}
            <div className="bg-white border border-[#173E30]/15 rounded-lg p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#173E30]/65">
                  <span>{t.common.venueShort}</span>
                  <span className="text-[#E9783E] font-semibold tabular-nums">
                    {Math.max(0, summary.quota5k - summary.count5k)} / {summary.quota5k} {t.event.remaining}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22]">
                  {t.event.cat5k}
                </h2>
                <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-5 pt-6 border-t border-[#173E30]/12">
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.regFee}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#102B22] tabular-nums">Rp150,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.donPart}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#E9783E] tabular-nums">Rp50,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.quota}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#102B22] tabular-nums">300</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.flagOff}</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-[#102B22] tabular-nums">06.45 WIB</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.cutOff}</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-[#102B22] tabular-nums">07.45 WIB</dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="mt-8 w-full py-3.5 bg-[#E9783E] hover:bg-[#d8672e] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
              >
                {t.nav.register} — 5K
              </button>
            </div>

            {/* 2K */}
            <div className="bg-white border border-[#173E30]/15 rounded-lg p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#173E30]/65">
                  <span>{t.common.venueShort}</span>
                  <span className="text-[#173E30] font-semibold tabular-nums">
                    {Math.max(0, summary.quota2k - summary.count2k)} / {summary.quota2k} {t.event.remaining}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22]">
                  {t.event.cat2k}
                </h2>
                <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-5 pt-6 border-t border-[#173E30]/12">
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.regFee}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#102B22] tabular-nums">Rp100,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.donPart}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#E9783E] tabular-nums">Rp25,000</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.quota}</dt>
                    <dd className="mt-1 font-mono text-lg font-bold text-[#102B22] tabular-nums">200</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.flagOff}</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-[#102B22] tabular-nums">06.45 WIB</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono text-[#173E30]/60">{t.event.cutOff}</dt>
                    <dd className="mt-1 font-mono text-base font-semibold text-[#102B22] tabular-nums">07.45 WIB</dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="mt-8 w-full py-3.5 bg-[#173E30] hover:bg-[#102B22] text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
              >
                {t.nav.register} — 2K
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Proposed Route Map */}
      <section className="py-12 sm:py-16 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RouteMap />
        </div>
      </section>

      {/* Race Pack & Collection */}
      <section className="py-20 bg-white border-y border-[#173E30]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.event.packTitle}
              </h2>
              <div className="mt-8 divide-y divide-[#173E30]/12 border-t border-[#173E30]/12">
                {t.event.packItems.map((item, idx) => {
                  const Icon = packIcons[idx] || ShieldCheck;
                  return (
                    <div key={item.name} className="py-5 flex items-start gap-4">
                      <div className="p-2.5 rounded-md bg-[#F7F5EC] text-[#173E30] shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#102B22]">{item.name}</h3>
                        <p className="mt-1 text-sm text-[#102B22]/75">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#173E30] text-[#F7F5EC] rounded-lg p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                {t.event.collectionTitle}
              </p>
              <h3 className="mt-3 font-display text-4xl font-bold text-white">
                {t.event.collectionDate}
              </h3>

              <div className="mt-6 space-y-4 text-sm border-t border-white/15 pt-6">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-[#E9783E] shrink-0" />
                  <span>{t.event.collectionDate}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#E9783E] shrink-0" />
                  <span className="font-mono">{t.event.collectionTime}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#E9783E] shrink-0" />
                  <span>{t.event.collectionPlace}</span>
                </div>
              </div>

              <p className="mt-6 pt-5 border-t border-white/15 text-xs text-[#A8B99C] leading-relaxed">
                {t.event.collectionNote}
              </p>

              <div className="mt-6">
                <MediaFrame
                  src="/media/sudirman-jakarta.jpg"
                  alt="Sudirman corridor near Plaza Timur GBK, Jakarta"
                  credit="Afrogindahood / Wikimedia Commons (CC BY-SA 3.0)"
                  aspectClass="aspect-[16/9]"
                  className="rounded overflow-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities & Event Activities */}
      <section className="py-20 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102B22]">
                {t.event.facilitiesTitle}
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.event.facilities.map((fac, idx) => {
                  const Icon = facilityIcons[idx] || ShieldCheck;
                  return (
                    <div key={fac.name} className="p-5 bg-white border border-[#173E30]/12 rounded-lg">
                      <Icon className="w-5 h-5 text-[#E9783E]" />
                      <h3 className="mt-3 font-display text-2xl font-bold text-[#102B22]">{fac.name}</h3>
                      <p className="mt-1.5 text-sm text-[#102B22]/75 leading-relaxed">{fac.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#102B22]">
                {t.home.activitiesTitle}
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.home.activities.map((act, idx) => (
                  <div key={act.title} className="p-5 bg-white border border-[#173E30]/12 rounded-lg">
                    <span className="font-mono text-xs text-[#173E30]/60">0{idx + 1}</span>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#102B22]">{act.title}</h3>
                    <p className="mt-1.5 text-sm text-[#102B22]/75 leading-relaxed">{act.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Editable Agenda Timeline */}
      <section className="py-20 bg-[#102B22] text-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
              {t.event.agendaTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8B99C]">
              {t.event.agendaSubtitle}
            </p>
          </div>

          <div className="divide-y divide-white/12 border-t border-b border-white/12">
            {agenda.map((item, idx) => {
              const isExpanded = activeAgendaIdx === idx;
              return (
                <div key={item.id} className="py-6">
                  <button
                    type="button"
                    onClick={() => setActiveAgendaIdx(isExpanded ? -1 : idx)}
                    className="w-full text-left grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline cursor-pointer"
                  >
                    <div className="md:col-span-3 font-mono text-sm text-[#E9783E] font-semibold tabular-nums">
                      {item.time_range}
                    </div>
                    <div className="md:col-span-6">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                        {lang === 'id' ? item.title_id : item.title_en}
                      </h3>
                    </div>
                    <div className="md:col-span-3 font-mono text-xs text-[#A8B99C] md:text-right">
                      {item.stage}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 md:grid md:grid-cols-12 gap-4">
                      <div className="md:col-start-4 md:col-span-9 text-sm text-[#F7F5EC]/80 leading-relaxed space-y-3">
                        <p>{lang === 'id' ? item.description_id : item.description_en}</p>
                        {item.speaker_name && (
                          <div className="pt-2 flex items-center gap-3 text-xs font-mono text-[#A8B99C]">
                            <span>{item.speaker_name}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lang === 'id' ? item.speaker_role_id : item.speaker_role_en}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Speakers */}
          {speakers.length > 0 && (
            <div className="mt-20">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-8">
                {t.event.speakersTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {speakers.map((sp) => (
                  <div key={sp.id} className="bg-[#173E30] border border-white/12 rounded-lg overflow-hidden">
                    <MediaFrame
                      src={sp.photo_url}
                      alt={sp.name}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="p-5">
                      <h3 className="font-display text-2xl font-bold text-white">{sp.name}</h3>
                      <p className="mt-1 text-xs font-mono text-[#E9783E]">
                        {lang === 'id' ? sp.role_id : sp.role_en}
                      </p>
                      <p className="text-xs text-[#A8B99C] mt-0.5">{sp.organization}</p>
                      <p className="mt-3 text-xs text-[#F7F5EC]/80 leading-relaxed">
                        {lang === 'id' ? sp.bio_id : sp.bio_en}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
