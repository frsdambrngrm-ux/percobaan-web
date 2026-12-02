import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { MediaFrame } from '../components/MediaFrame';

export function AboutPage() {
  const { lang, navigate } = useApp();
  const t = getT(lang);
  const [selectedAllocation, setSelectedAllocation] = useState(0);

  const activeAlloc = t.about.allocations[selectedAllocation];

  return (
    <div className="pt-16">
      {/* Editorial Hero */}
      <section className="bg-[#102B22] text-[#F7F5EC] py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
                GREEN STEPS 2027 · {t.common.organizer}
              </p>
              <h1 className="mt-4 font-display text-6xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[0.92] text-white">
                {t.about.headline}
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-[#F7F5EC]/85 max-w-2xl leading-relaxed">
                {t.about.subhead}
              </p>
            </div>
            <div className="lg:col-span-5">
              <MediaFrame
                src="/media/rainforest-kerinci.jpg"
                alt="Kerinci Seblat National Park tropical mountain forest"
                credit="Ardi Ryan Dirza / Wikimedia Commons (CC BY-SA 4.0)"
                aspectClass="aspect-[16/10]"
                className="rounded-lg overflow-hidden"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 01. THE FOREST WE LOVE */}
      <section className="py-20 sm:py-24 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <MediaFrame
                src="/media/orangutan-tanjung-puting.jpg"
                alt="Bornean orangutan in Tanjung Puting National Park, Kalimantan"
                credit="Charlsmile / Wikimedia Commons (CC BY-SA 4.0)"
                caption={lang === 'id' ? 'Orangutan Kalimantan di Taman Nasional Tanjung Puting' : 'Bornean Orangutan in Tanjung Puting National Park, Central Kalimantan'}
                aspectClass="aspect-[3/4]"
                className="rounded-lg overflow-hidden"
              />
            </div>
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
                {t.about.forestLabel}
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.about.forestTitle}
              </h2>
              <p className="mt-6 text-base sm:text-lg text-[#102B22]/85 leading-relaxed max-w-2xl">
                {t.about.forestBody}
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-[#173E30]/15">
                <MediaFrame
                  src="/media/sumatran-tiger.jpg"
                  alt="Sumatran tiger (Panthera tigris sumatrae)"
                  credit="Theo Kruse / Wikimedia Commons (CC BY-SA 4.0)"
                  caption={lang === 'id' ? 'Harimau Sumatra — spesies kunci ekosistem hutan' : 'Sumatran Tiger — flagship species of Sumatra’s forests'}
                  aspectClass="aspect-[4/3]"
                  className="rounded-lg overflow-hidden"
                />
                <MediaFrame
                  src="/media/mangrove-reforestation.jpg"
                  alt="Indonesian mangrove and coastal forest reforestation"
                  credit="Irwandi wancaleu / Wikimedia Commons (CC BY-SA 4.0)"
                  caption={lang === 'id' ? 'Rehabilitasi hutan bakau dan pesisir Nusantara' : 'Community mangrove & forest restoration efforts'}
                  aspectClass="aspect-[4/3]"
                  className="rounded-lg overflow-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. THE CRISIS WE CANNOT IGNORE (Karhutla Documentation) */}
      <section className="py-20 sm:py-24 bg-[#102B22] text-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-widest text-[#E9783E]">
                {t.about.crisisLabel}
              </p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
                {t.about.crisisTitle}
              </h2>
              <p className="mt-6 text-base sm:text-lg text-[#F7F5EC]/85 leading-relaxed">
                {t.about.crisisBody}
              </p>

              <div className="mt-8 pt-6 border-t border-white/15">
                <MediaFrame
                  src="/media/karhutla-haze-town.jpg"
                  alt="Dense forest fire smoke haze blanketing residential town in Indonesia"
                  credit="Zenibas / Wikimedia Commons (CC0 1.0)"
                  caption={lang === 'id' ? 'Dokumentasi kabut asap akibat kebakaran hutan dan lahan' : 'Documented urban smoke haze resulting from forest and land fires'}
                  aspectClass="aspect-[16/9]"
                  className="rounded-lg overflow-hidden"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src="/media/nasa-borneo-sumatra-fires.jpg"
                alt="NASA MODIS satellite view of smoke plumes and fire detections across Borneo and Sumatra"
                credit="Jesse Allen / NASA Earth Observatory (Public Domain)"
                caption={
                  lang === 'id'
                    ? 'Citra satelit NASA Earth Observatory memperlihatkan kepulan asap dan anomali termal di Kalimantan dan Sumatra.'
                    : 'NASA Earth Observatory satellite observation illustrating smoke plumes and thermal anomalies across Borneo and Sumatra.'
                }
                aspectClass="aspect-square"
                className="rounded-lg overflow-hidden"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 03. EVERY STEP HAS A PURPOSE & THREE PILLARS */}
      <section className="py-20 sm:py-24 bg-white border-b border-[#173E30]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
              {t.about.purposeLabel}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
              {t.about.purposeTitle}
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#102B22]/80 leading-relaxed">
              {t.about.purposeBody}
            </p>
          </div>

          <div className="mt-14 pt-10 border-t border-[#173E30]/15">
            <h3 className="font-display text-3xl font-bold text-[#102B22] mb-8">
              {t.about.pillarsTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {t.home.pillars.map((p) => (
                <div key={p.index} className="p-7 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg">
                  <div className="font-mono text-xs text-[#E9783E] font-semibold">
                    {p.index} · {p.name}
                  </div>
                  <h4 className="mt-3 font-display text-2xl font-bold text-[#102B22]">
                    {p.headline}
                  </h4>
                  <p className="mt-3 text-sm text-[#102B22]/75 leading-relaxed">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 04. OUR MISSION: INTERACTIVE DONATION ALLOCATION INFOGRAPHIC */}
      <section className="py-20 sm:py-24 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/70">
              {t.about.missionLabel}
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
              {t.about.missionTitle}
            </h2>
            <p className="mt-3 text-base text-[#102B22]/75">
              {t.about.missionSubtitle}
            </p>
          </div>

          {/* Interactive Proportional Allocation Bar */}
          <div className="bg-white border border-[#173E30]/15 rounded-lg p-6 sm:p-8">
            <div className="flex h-14 sm:h-16 w-full rounded-md overflow-hidden border border-[#173E30]/15">
              {t.about.allocations.map((alloc, i) => {
                const colors = ['bg-[#173E30] text-white', 'bg-[#E9783E] text-white', 'bg-[#2C5F4C] text-white', 'bg-[#A8B99C] text-[#102B22]'];
                const isSelected = selectedAllocation === i;
                return (
                  <button
                    key={alloc.percent}
                    type="button"
                    onClick={() => setSelectedAllocation(i)}
                    style={{ width: `${alloc.percent}%` }}
                    className={`${colors[i]} flex items-center justify-center font-display text-xl sm:text-2xl font-bold tabular-nums transition-opacity cursor-pointer ${
                      isSelected ? 'opacity-100 ring-2 ring-inset ring-white/80' : 'opacity-80 hover:opacity-100'
                    }`}
                    aria-label={`${alloc.percent}% ${alloc.title}`}
                  >
                    {alloc.percent}%
                  </button>
                );
              })}
            </div>

            {/* Interactive Selector List + Active Detail Panel */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 flex flex-col gap-2">
                {t.about.allocations.map((alloc, i) => (
                  <button
                    key={alloc.title}
                    type="button"
                    onClick={() => setSelectedAllocation(i)}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-md text-left transition-colors cursor-pointer ${
                      selectedAllocation === i
                        ? 'bg-[#173E30] text-white'
                        : 'bg-[#F7F5EC] text-[#102B22] hover:bg-[#173E30]/10'
                    }`}
                  >
                    <span className="text-sm font-semibold pr-4">{alloc.title}</span>
                    <span className="font-mono text-sm font-bold tabular-nums shrink-0">{alloc.percent}%</span>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 bg-[#F7F5EC] border border-[#173E30]/12 rounded-lg">
                <div className="font-display text-6xl font-extrabold text-[#E9783E] tabular-nums">
                  {activeAlloc.percent}%
                </div>
                <h3 className="mt-2 font-display text-3xl font-bold text-[#102B22]">
                  {activeAlloc.title}
                </h3>
                <p className="mt-4 text-base text-[#102B22]/80 leading-relaxed">
                  {activeAlloc.detail}
                </p>
                <p className="mt-6 pt-4 border-t border-[#173E30]/12 text-xs font-mono text-[#173E30]/65">
                  {t.common.fundraisingTarget} · {t.common.everyStep}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emotional CTA */}
      <section className="py-20 bg-[#173E30] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
            {t.about.ctaTitle}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#A8B99C]">
            {t.about.ctaBody}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-7 py-3.5 bg-[#E9783E] hover:bg-[#d8672e] text-white font-semibold text-sm rounded-md inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{t.nav.register}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/donate')}
              className="px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm rounded-md cursor-pointer"
            >
              {t.nav.donate}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
