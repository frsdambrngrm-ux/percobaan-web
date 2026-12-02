import { useState } from 'react';
import { Trees } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  credit?: string;
  caption?: string;
  aspectClass?: string;
  imgClassName?: string;
  className?: string;
}

export function MediaFrame({
  src,
  alt,
  credit,
  caption,
  aspectClass = 'aspect-[16/10]',
  imgClassName = '',
  className = '',
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`group ${className}`}>
      <div className={`relative overflow-hidden bg-[#102B22] ${aspectClass}`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imgClassName}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#173E30] to-[#102B22] text-[#F7F5EC]">
            <Trees className="w-8 h-8 text-[#A8B99C] mb-3" />
            <p className="text-xs tracking-wide text-[#A8B99C] max-w-xs">{alt}</p>
          </div>
        )}
      </div>
      {(caption || credit) && (
        <figcaption className="mt-2.5 flex flex-col gap-0.5 text-xs text-[#173E30]/75 leading-relaxed">
          {caption && <span>{caption}</span>}
          {credit && <span className="font-mono text-[11px] text-[#173E30]/55">Credit: {credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
