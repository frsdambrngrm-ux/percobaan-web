import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { RoutePath } from '../types';

export function Footer() {
  const { lang, navigate } = useApp();
  const t = getT(lang);

  const links: { path: RoutePath; label: string }[] = [
    { path: '/', label: t.nav.home },
    { path: '/about', label: t.nav.about },
    { path: '/event', label: t.nav.event },
    { path: '/register', label: t.nav.register },
    { path: '/donate', label: t.nav.donate },
    { path: '/media', label: t.nav.media },
  ];

  return (
    <footer className="bg-[#102B22] text-[#F7F5EC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              GREEN STEPS 2027
            </p>
            <p className="mt-2 text-sm font-medium text-[#A8B99C]">
              RUN FOR OUR FOREST
            </p>
            <p className="mt-4 text-sm text-[#F7F5EC]/80 max-w-sm leading-relaxed">
              {t.footer.tagline}
              <br />
              <span className="text-[#A8B99C]">{t.footer.indonesianTagline}</span>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-[#A8B99C] mb-4">
              {t.footer.navigation}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {links.map((item) => (
                <li key={item.path}>
                  <button
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="text-[#F7F5EC]/85 hover:text-[#E9783E] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4 text-sm">
            <h3 className="text-xs font-mono uppercase tracking-widest text-[#A8B99C]">
              {t.footer.eventInfo}
            </h3>
            <div className="space-y-1.5 text-[#F7F5EC]/85">
              <p>{t.common.dateShort} · {t.common.timeRange}</p>
              <p>{t.common.venueFull}</p>
              <p>{t.common.organizer}</p>
              <p className="text-[#A8B99C]">{t.common.dressCode}</p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A8B99C] hover:text-white border border-white/15 px-3 py-1.5 rounded cursor-pointer transition-colors"
              >
                {t.nav.admin}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8B99C]">
          <p>{t.footer.copyright}</p>
          <p>{t.common.currencyNote}</p>
        </div>
      </div>
    </footer>
  );
}
