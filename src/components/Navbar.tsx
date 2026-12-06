import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, X} from 'lucide-react';
import {useTheme} from '../context/ThemeContext.tsx';
import {BrandLogo} from './BrandLogo.tsx';
import {ARCH_EASE} from './ArchitecturalMotion.tsx';

interface NavbarProps {
  onRequestQuote: () => void;
}

const NAV_LINKS = [
  {label: 'About', href: '#about'},
  {label: 'Services', href: '#services'},
  {label: 'Configurator', href: '#configurator'},
  {label: 'Projects', href: '#projects'},
  {label: 'Inquiry', href: '#inquiry'},
];

export function Navbar({onRequestQuote}: NavbarProps) {
  const {theme} = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileNav = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8D8D2] bg-[#F4F4F1]/95 backdrop-blur-xs dark:border-[#2D2D29] dark:bg-[#111111]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A17]"
          aria-label="Zekaryas General Metal Works home"
        >
          <BrandLogo tone={theme === 'dark' ? 'light' : 'dark'} size="sm" />
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A4A45] transition-colors duration-150 hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A17]"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-[2px] scale-x-0 bg-[#C85A17] transition-transform duration-150 origin-left group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileTap={{scale: 0.98}}
            onClick={onRequestQuote}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-[2px] bg-[#111111] px-4 py-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] transition-colors duration-150 hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
          >
            Request Quote
          </motion.button>

          <motion.button
            type="button"
            whileTap={{scale: 0.94}}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] text-[#111111] dark:border-[#2D2D29] dark:bg-[#1A1A18] dark:text-[#F4F4F1] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}
            transition={{duration: 0.2, ease: ARCH_EASE}}
            className="overflow-hidden border-t border-[#D8D8D2] bg-[#F4F4F1] px-4 py-4 dark:border-[#2D2D29] dark:bg-[#111111] md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col divide-y divide-[#D8D8D2] border border-[#D8D8D2] dark:divide-[#2D2D29] dark:border-[#2D2D29]"
            >
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleMobileNav(item.href)}
                  className="flex min-h-[44px] w-full items-center px-3.5 text-left font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.12em] text-[#111111] hover:bg-[#ECECE7] dark:text-[#F4F4F1] dark:hover:bg-[#1A1A18] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRequestQuote();
                }}
                className="flex min-h-[46px] w-full items-center justify-center bg-[#111111] px-4 py-2.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] cursor-pointer"
              >
                Request Quote
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
