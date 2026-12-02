import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';

// Sunday, 25 April 2027 05:30 WIB (UTC+7)
const TARGET_TIMESTAMP = new Date('2027-04-25T05:30:00+07:00').getTime();

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, TARGET_TIMESTAMP - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function CountdownBar() {
  const { lang } = useApp();
  const t = getT(lang);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { value: timeLeft.days, label: t.home.days },
    { value: timeLeft.hours, label: t.home.hours },
    { value: timeLeft.minutes, label: t.home.minutes },
    { value: timeLeft.seconds, label: t.home.seconds },
  ];

  return (
    <section
      aria-label={t.home.countdownLabel}
      className="bg-[#102B22] text-[#F7F5EC] border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
            {t.home.countdownLabel}
          </p>
          <p className="mt-1 text-sm text-[#F7F5EC]/80">
            {t.common.venueShort} · {t.common.targetParticipants}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-4 sm:gap-8 w-full lg:w-auto">
          {units.map((u) => (
            <div key={u.label} className="border-t border-white/15 pt-2 lg:border-t-0 lg:pt-0 lg:border-l lg:border-white/15 lg:pl-6 first:border-l-0 first:pl-0">
              <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white tabular-nums leading-none">
                {String(u.value).padStart(2, '0')}
              </div>
              <div className="mt-1.5 font-mono text-[11px] uppercase tracking-widest text-[#A8B99C]">
                {u.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
