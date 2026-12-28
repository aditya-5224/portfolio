import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, MessageCircle, ChevronUp } from 'lucide-react';

const NAV_LINKS = [
  { href: '#coding-stats', label: 'Stats', index: 1 },
  { href: '#projects', label: 'Projects', index: 2 },
  { href: '#skills', label: 'Skills', index: 3 },
  { href: '#education', label: 'Education', index: 4 },
];

export default function Navbar() {
  const [showConnectMenu, setShowConnectMenu] = useState(false);
  const [visible, setVisible] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartY = useRef(0);
  const menuRef = useRef(null);

  const handleEmailClick = () => {
    window.location.href = 'mailto:yadi.tya5224@gmail.com';
    setShowConnectMenu(false);
  };

  const handleWhatsAppClick = () => {
    window.open('https://wa.me/7068731914', '_blank', 'noopener,noreferrer');
    setShowConnectMenu(false);
  };

  // Sync active section from FullPageScroll custom event
  useEffect(() => {
    const onSectionChange = (e) => {
      const idx = e.detail?.index;
      if (typeof idx === 'number') {
        setActiveIndex(idx);
        setVisible(true);
      }
    };
    window.addEventListener('portfolio:sectionchange', onSectionChange);
    return () => window.removeEventListener('portfolio:sectionchange', onSectionChange);
  }, []);

  // Close quick-connect popover on outside click
  useEffect(() => {
    if (!showConnectMenu) return;
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowConnectMenu(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [showConnectMenu]);

  // Passive auto-hide on downward wheel/swipe gestures
  useEffect(() => {
    const handleWheel = (e) => {
      if (e.deltaY > 18) {
        setVisible(false);
        setShowConnectMenu(false);
      } else if (e.deltaY < -18) {
        setVisible(true);
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1) touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      if (diff > 55) {
        setVisible(false);
        setShowConnectMenu(false);
      } else if (diff < -55) {
        setVisible(true);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  return (
    <motion.nav
      aria-label="Primary navigation"
      initial={false}
      animate={{ y: visible ? 0 : 110, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="glass-light fixed bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 sm:gap-6 px-4 sm:px-7 py-2.5 sm:py-3 rounded-full max-w-[94vw]"
    >
      {/* Nav links */}
      <div className="flex items-center gap-3 sm:gap-6 text-[10px] sm:text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#5c4d44]">
        {NAV_LINKS.map((item) => {
          const isActive = activeIndex === item.index;
          return (
            <a
              key={item.href}
              href={item.href}
              className={`relative py-1 transition-colors duration-200 whitespace-nowrap ${
                isActive ? 'text-[#c85a32]' : 'hover:text-[#c85a32]'
              }`}
            >
              {item.label}
              {isActive && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d96b43] rounded-full"
                />
              )}
            </a>
          );
        })}
      </div>

      <div className="h-4 w-[1px] bg-[#8c5c3b]/20 hidden sm:block" />

      {/* Connect action + Quick Email/WhatsApp menu */}
      <div className="relative flex items-center gap-1.5" ref={menuRef}>
        <a
          href="#connect"
          className="inline-flex items-center rounded-full px-3.5 sm:px-4 py-1.5 text-[10px] sm:text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#c85a32] hover:bg-[#d96b43] hover:text-white transition-all duration-250 no-underline whitespace-nowrap"
          style={{
            border: '1px solid rgba(217, 107, 67, 0.32)',
            background: 'rgba(217, 107, 67, 0.08)',
          }}
        >
          Connect
        </a>
        <button
          type="button"
          onClick={() => setShowConnectMenu((v) => !v)}
          aria-label="Quick connect options"
          aria-expanded={showConnectMenu}
          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:text-brand-red hover:bg-brand-red/10 transition-colors cursor-pointer"
        >
          <ChevronUp
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              showConnectMenu ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {showConnectMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="glass-elevated absolute bottom-12 right-0 flex flex-col gap-1.5 p-2 min-w-[170px]"
            >
              <button
                type="button"
                onClick={handleEmailClick}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-brand-red/10 hover:text-brand-red transition-colors cursor-pointer text-left"
              >
                <Mail className="w-3.5 h-3.5 text-brand-red" />
                Email Me
              </button>
              <button
                type="button"
                onClick={handleWhatsAppClick}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 hover:bg-emerald-500/10 hover:text-emerald-600 transition-colors cursor-pointer text-left"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                WhatsApp
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
