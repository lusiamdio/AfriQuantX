import React, { useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Film } from 'lucide-react';

interface HeroVideoBackgroundProps {
  videoSrc?: string;
  videoId?: string;
  overlayOpacity?: number;
  darkMode?: boolean;
  title?: string;
  creditLabel?: string;
}

export function HeroVideoBackground({
  videoSrc,
  videoId = 't5lO9Z42nZ0',
  overlayOpacity = 0.75,
  darkMode = false,
  title = 'Global Financial Markets',
  creditLabel = 'LIVE FEED • FINANCIAL REFLECTIONS'
}: HeroVideoBackgroundProps) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-[#071426]">
      {/* HTML5 Direct Video Background or YouTube Container */}
      <div className={`absolute inset-0 w-full h-full pointer-events-none ${darkMode ? 'opacity-65' : 'opacity-55'}`}>
        {videoSrc ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : (
          <div className="w-full h-full scale-125 lg:scale-110">
            <iframe
              className="w-full h-full object-cover"
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&autohide=1&modestbranding=1&rel=0&enablejsapi=1&playsinline=1`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        )}
      </div>

      {/* Crisp Backdrop Overlay ensuring high-contrast text legibility */}
      <div 
        className="absolute inset-0 bg-[#071426] backdrop-blur-[0.5px]"
        style={{ opacity: overlayOpacity }}
      />

      {/* Small Video Credit Badge */}
      <div className="absolute bottom-3 right-6 pointer-events-auto hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[#8B98AA] text-[10px] font-mono">
        <Film className="w-3 h-3 text-[#D9A94E]" />
        <span>{creditLabel}</span>
      </div>
    </div>
  );
}
