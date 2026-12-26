import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';

interface TypewriterSplashProps {
  onFinish: () => void;
}

export const GENIUS_LOGO_URL = '/assets/aistudio/IMG-20261225-WA0036_a47cbc6c.jpg';
const GREETING_TEXT = 'جينس يرحب بك';
const COUNTDOWN_LABEL = 'سيتم فتح عالمك خلال';
const TOTAL_SECONDS = 5;

export const TypewriterSplash: React.FC<TypewriterSplashProps> = ({ onFinish }) => {
  const [typed, setTyped] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [closing, setClosing] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  // Keyboard typewriter effect for welcome greeting
  useEffect(() => {
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      setTyped(GREETING_TEXT.slice(0, idx));
      if (idx >= GREETING_TEXT.length) {
        window.clearInterval(interval);
      }
    }, 55);
    return () => window.clearInterval(interval);
  }, []);

  // 5-second visual countdown ring + numeric ticker
  useEffect(() => {
    const step = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(step);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(step);
  }, []);

  useEffect(() => {
    if (secondsLeft !== 0) return;
    const t = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(onFinish, 360);
    }, 280);
    return () => window.clearTimeout(t);
  }, [secondsLeft, onFinish]);

  const handleSkip = () => {
    setClosing(true);
    window.setTimeout(onFinish, 200);
  };

  const progressFraction = (TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090B] px-6 transition-all duration-350 ${
        closing ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-label="شاشة بداية جينس"
    >
      {/* Subtle crimson radial depth backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(220,38,38,0.22),transparent_62%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl space-y-7">
        {/* Animated Widescreen Logo with Crimson Glow */}
        <div className="relative flex flex-col items-center justify-center">
          <div className="w-[320px] sm:w-[460px] aspect-[3/2] rounded-2xl overflow-hidden border-2 border-red-600/70 bg-[#09090B] shadow-2xl shadow-red-950/80 flex items-center justify-center animate-genius-float">
            {!logoFailed ? (
              <img
                src={GENIUS_LOGO_URL}
                alt="EGENIUS NEMESIS"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Shield className="w-16 h-16 text-red-500" />
            )}
          </div>
        </div>

        {/* Greeting Typewriter */}
        <div className="space-y-4">
          <div className="text-xs font-medium tracking-wide text-red-400">
            EGENIUS NEMESIS v3.7 · مختبر الهاردات والفلاشات والبطاريات (أسود × أحمر)
          </div>
          <h1
            className="min-h-[3.2rem] text-xl sm:text-3xl font-bold text-zinc-100 leading-relaxed [text-wrap:balance]"
            aria-live="polite"
          >
            <span>{typed}</span>
            <span
              className="inline-block w-[3px] h-7 bg-red-500 align-middle mr-1.5 animate-pulse"
              aria-hidden="true"
            />
          </h1>

          {/* 5-Second Countdown */}
          <div className="pt-2 flex flex-col items-center gap-2">
            <p className="text-sm text-zinc-400">{COUNTDOWN_LABEL}</p>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl font-bold tabular text-red-500 transition-transform duration-200">
                {secondsLeft}
              </span>
              <span className="text-sm text-zinc-400">ثانية</span>
            </div>
            <div className="w-56 h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-red-600 rounded-full transition-[width] duration-700 ease-out"
                style={{ width: `${Math.min(100, progressFraction * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="px-5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 border border-red-500 rounded-lg transition-colors cursor-pointer"
        >
          دخول الآن
        </button>
      </div>
    </div>
  );
};
