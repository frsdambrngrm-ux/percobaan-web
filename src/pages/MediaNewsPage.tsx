import { useEffect, useState } from 'react';
import { ExternalLink, X, Camera, Satellite } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';
import { Article, GalleryItem } from '../types';
import { MediaFrame } from '../components/MediaFrame';

export function MediaNewsPage() {
  const { lang } = useApp();
  const t = getT(lang);

  const [activeTab, setActiveTab] = useState<'memory' | 'watch'>('watch');
  const [articles, setArticles] = useState<Article[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetch('/api/articles')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setArticles(d))
      .catch(() => {});

    fetch('/api/gallery')
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setGallery(d))
      .catch(() => {});
  }, []);

  const filteredGallery =
    galleryFilter === 'all'
      ? gallery
      : gallery.filter((g) => g.category === galleryFilter);

  const featuredArticle = articles.find((a) => a.is_featured === 1) || articles[0];
  const otherArticles = articles.filter((a) => a.id !== featuredArticle?.id);

  const categoryKeys = Object.keys(t.media.categories) as Array<keyof typeof t.media.categories>;

  return (
    <div className="pt-16">
      {/* Header & Section Switcher */}
      <section className="bg-[#102B22] text-[#F7F5EC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#A8B99C]">
            GREEN STEPS 2027 · ARCHIVE & DISPATCH
          </p>
          <h1 className="mt-3 font-display text-5xl sm:text-7xl font-extrabold tracking-tight leading-[0.94] text-white">
            {t.media.headline}
          </h1>

          <div className="mt-8 inline-flex bg-white/10 p-1 rounded-md">
            <button
              type="button"
              onClick={() => setActiveTab('watch')}
              className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'watch'
                  ? 'bg-[#E9783E] text-white'
                  : 'text-[#F7F5EC]/80 hover:text-white'
              }`}
            >
              {t.media.tabWatch}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('memory')}
              className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'memory'
                  ? 'bg-[#E9783E] text-white'
                  : 'text-[#F7F5EC]/80 hover:text-white'
              }`}
            >
              {t.media.tabMemory}
            </button>
          </div>
        </div>
      </section>

      {/* B. FOREST WATCH */}
      {activeTab === 'watch' && (
        <section className="py-16 sm:py-20 bg-[#F7F5EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <div>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#102B22] tracking-tight">
                {t.media.watchHeadline}
              </h2>
              <p className="mt-3 text-base text-[#102B22]/80 max-w-2xl">
                {t.media.watchSubhead}
              </p>
            </div>

            {/* Featured Briefing */}
            {featuredArticle && (
              <article className="bg-white border border-[#173E30]/15 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <MediaFrame
                    src={featuredArticle.image_url}
                    alt={lang === 'id' ? featuredArticle.title_id : featuredArticle.title_en}
                    aspectClass="aspect-[16/11] lg:h-full"
                    className="h-full"
                  />
                </div>
                <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#E9783E] font-semibold">
                      <span>{t.media.featuredBadge}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredArticle.publisher}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{featuredArticle.published_date}</span>
                    </div>
                    <h3 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-[#102B22] leading-tight">
                      {lang === 'id' ? featuredArticle.title_id : featuredArticle.title_en}
                    </h3>
                    <p className="mt-4 text-base text-[#102B22]/80 leading-relaxed">
                      {lang === 'id' ? featuredArticle.summary_id : featuredArticle.summary_en}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#173E30]/12 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <span className="font-mono text-[#173E30]/60">
                      Credit: {featuredArticle.image_credit}
                    </span>
                    <a
                      href={featuredArticle.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#E9783E] hover:underline"
                    >
                      <span>{t.common.readSource}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            )}

            {/* Credible Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {otherArticles.map((art) => (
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
                      <p className="mt-3 text-sm text-[#102B22]/75 leading-relaxed">
                        {lang === 'id' ? art.summary_id : art.summary_en}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 flex items-center justify-between gap-2 text-xs border-t border-[#173E30]/10">
                    <span className="font-mono text-[11px] text-[#173E30]/55 truncate">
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

            {/* Karhutla Satellite & Official Monitoring Brief */}
            <div className="bg-[#102B22] text-[#F7F5EC] rounded-lg p-8 sm:p-10">
              <div className="flex items-start gap-3">
                <Satellite className="w-6 h-6 text-[#E9783E] shrink-0 mt-1" />
                <div>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-white">
                    {t.media.monitoringTitle}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A8B99C] leading-relaxed max-w-4xl">
                    {t.media.monitoringDisclaimer}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {t.media.monitoringCards.map((card) => (
                  <div key={card.label} className="p-5 bg-[#173E30] border border-white/12 rounded-md">
                    <p className="font-mono text-[11px] text-[#E9783E]">{card.source}</p>
                    <h4 className="mt-2 font-display text-2xl font-bold text-white">{card.label}</h4>
                    <p className="mt-2 text-xs text-[#F7F5EC]/80 leading-relaxed">{card.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* A. MEMORY LANE GALLERY */}
      {activeTab === 'memory' && (
        <section className="py-16 sm:py-20 bg-[#F7F5EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-base text-[#102B22]/80 max-w-2xl">
              {t.media.memorySubhead}
            </p>

            {/* Interactive Category Filter Buttons */}
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGalleryFilter('all')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  galleryFilter === 'all'
                    ? 'bg-[#173E30] text-white'
                    : 'bg-white text-[#102B22] border border-[#173E30]/15 hover:border-[#173E30]'
                }`}
              >
                {t.media.allCategories}
              </button>
              {categoryKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGalleryFilter(key)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    galleryFilter === key
                      ? 'bg-[#173E30] text-white'
                      : 'bg-white text-[#102B22] border border-[#173E30]/15 hover:border-[#173E30]'
                  }`}
                >
                  {t.media.categories[key]}
                </button>
              ))}
            </div>

            {/* Race Day Coming Soon State when filtered to race_day and empty */}
            {galleryFilter === 'race_day' && filteredGallery.length === 0 ? (
              <div className="mt-10 p-12 sm:p-16 bg-[#102B22] text-white rounded-lg text-center">
                <Camera className="w-10 h-10 text-[#E9783E] mx-auto" />
                <h2 className="mt-4 font-display text-3xl sm:text-4xl font-bold">
                  {t.media.raceDayComingSoonTitle}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#A8B99C] max-w-xl mx-auto">
                  {t.media.raceDayComingSoonBody}
                </p>
              </div>
            ) : (
              <div className="mt-10 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                {filteredGallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="w-full text-left break-inside-avoid bg-white border border-[#173E30]/12 rounded-lg overflow-hidden block hover:border-[#173E30] transition-colors cursor-pointer"
                  >
                    {item.media_type === 'video' ? (
                      <video
                        src={item.media_url}
                        controls
                        className="w-full h-auto bg-[#102B22]"
                      />
                    ) : (
                      <MediaFrame
                        src={item.media_url}
                        alt={lang === 'id' ? item.title_id : item.title_en}
                        aspectClass="aspect-auto"
                      />
                    )}
                    <div className="p-5">
                      <p className="font-mono text-[11px] text-[#E9783E]">
                        {t.media.categories[item.category]}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-[#102B22]">
                        {lang === 'id' ? item.title_id : item.title_en}
                      </h3>
                      <p className="mt-2 text-xs text-[#102B22]/75 leading-relaxed">
                        {lang === 'id' ? item.caption_id : item.caption_en}
                      </p>
                      <p className="mt-3 font-mono text-[10px] text-[#173E30]/55">
                        {item.credit}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#102B22]/95 text-white flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-2.5 bg-white/10 hover:bg-white/20 rounded-full cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            className="max-w-5xl w-full max-h-[90vh] flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxItem.media_type === 'video' ? (
              <video src={lightboxItem.media_url} controls autoPlay className="max-h-[70vh] mx-auto rounded" />
            ) : (
              <img
                src={lightboxItem.media_url}
                alt={lang === 'id' ? lightboxItem.title_id : lightboxItem.title_en}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto mx-auto object-contain rounded"
              />
            )}
            <div className="text-center max-w-2xl mx-auto">
              <h3 className="font-display text-3xl font-bold">
                {lang === 'id' ? lightboxItem.title_id : lightboxItem.title_en}
              </h3>
              <p className="mt-1 text-sm text-[#F7F5EC]/80">
                {lang === 'id' ? lightboxItem.caption_id : lightboxItem.caption_en}
              </p>
              <p className="mt-2 font-mono text-xs text-[#A8B99C]">
                Credit: {lightboxItem.credit}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
