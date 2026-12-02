import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { RoutePath } from '../types';

export function Navbar() {
  const { lang, setLang, route, navigate } = useApp();
  const t = getT(lang);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHeroTransparent = route === '/' && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks: { path: RoutePath; label: string }[] = [
    { path: '/', label: t.nav.home },
    { path: '/about', label: t.nav.about },
    { path: '/event', label: t.nav.event },
    { path: '/donate', label: t.nav.donate },
    { path: '/media', label: t.nav.media },
  ];

  const handleNav = (path: RoutePath) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          isHeroTransparent
            ? 'bg-gradient-to-b from-[#102B22]/85 to-transparent text-white border-b border-white/10'
            : 'bg-[#F7F5EC]/95 backdrop-blur-md text-[#102B22] border-b border-[#173E30]/12'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single text element, no subtitles) */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-display text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9783E]"
          >
            GREEN STEPS 2027
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((item) => {
              const active = route === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9783E] ${
                    active
                      ? isHeroTransparent
                        ? 'text-white font-semibold'
                        : 'text-[#173E30] font-semibold'
                      : isHeroTransparent
                      ? 'text-white/80 hover:text-white'
                      : 'text-[#102B22]/70 hover:text-[#173E30]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[2px] ${
                        isHeroTransparent ? 'bg-[#E9783E]' : 'bg-[#173E30]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Primary Action */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className={`flex items-center rounded-md p-0.5 text-xs font-mono ${
                isHeroTransparent ? 'bg-white/15 text-white' : 'bg-[#173E30]/10 text-[#102B22]'
              }`}
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'id'
                    ? isHeroTransparent
                      ? 'bg-white text-[#102B22] font-semibold'
                      : 'bg-[#173E30] text-white font-semibold'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? isHeroTransparent
                      ? 'bg-white text-[#102B22] font-semibold'
                      : 'bg-[#173E30] text-white font-semibold'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNav('/register')}
              className="px-4 py-2 bg-[#E9783E] hover:bg-[#d8672e] text-white text-xs font-semibold tracking-wide rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t.nav.register}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'id' : 'en')}
              className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded border cursor-pointer ${
                isHeroTransparent
                  ? 'border-white/30 text-white'
                  : 'border-[#173E30]/25 text-[#102B22]'
              }`}
              aria-label="Toggle language"
            >
              {lang === 'en' ? 'EN' : 'ID'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="p-2 rounded-md cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 pt-16 bg-[#102B22] text-[#F7F5EC] lg:hidden flex flex-col justify-between p-6 overflow-y-auto">
          <nav className="flex flex-col divide-y divide-white/10">
            {navLinks.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`py-4 text-left font-display text-3xl font-bold tracking-tight cursor-pointer ${
                  route === item.path ? 'text-[#E9783E]' : 'text-[#F7F5EC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="py-4 text-left text-sm font-medium text-[#A8B99C] cursor-pointer"
            >
              {t.nav.admin}
            </button>
          </nav>

          <div className="pt-6 border-t border-white/15 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleNav('/register')}
              className="w-full py-3.5 bg-[#E9783E] text-white font-semibold rounded-md text-center cursor-pointer"
            >
              {t.nav.register}
            </button>
            <p className="text-xs text-[#A8B99C] text-center">{t.common.everyStep}</p>
          </div>
        </div>
      )}
    </>
  );
}
