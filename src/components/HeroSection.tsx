import {useState} from 'react';
import {motion} from 'motion/react';
import {ArrowRight, Box, Layers, Mail, Moon, Phone, Send, Sun} from 'lucide-react';
import {useTheme} from '../context/ThemeContext.tsx';
import {WORKSHOP_CONTACT, WORKSHOP_METRICS} from '../data/workshopData.ts';
import {ARCH_EASE, MagneticButton, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';
import {Metalwork3DViewer} from './Metalwork3DViewer.tsx';
import {HeroWorkshopSchematic} from './MetalworkBlueprint.tsx';

interface HeroSectionProps {
  onRequestQuote: () => void;
}

export function HeroSection({onRequestQuote}: HeroSectionProps) {
  const {theme, setTheme} = useTheme();
  const [heroView, setHeroView] = useState<'3d' | '2d'>('3d');

  return (
    <section
      id="top"
      className="border-b border-[#D8D8D2] bg-[#F4F4F1] pt-8 pb-14 dark:border-[#2D2D29] dark:bg-[#111111] lg:pt-12 lg:pb-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean workspace toolbar row with Light/Dark theme switch */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D8D2] pb-4 dark:border-[#2D2D29]">
          <SectionIndex index="00" label="ARCHITECTURAL STEEL STUDIO" />

          <div
            role="group"
            aria-label="Color theme mode"
            className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-[#111111] text-[#F4F4F1]'
                  : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
              }`}
            >
              <Sun className="h-3 w-3" />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#F4F4F1] text-[#111111]'
                  : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
              }`}
            >
              <Moon className="h-3 w-3" />
              Dark
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h1 className="max-w-xl text-balance font-[family-name:var(--font-display)] text-[2.45rem] leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-[3.25rem] lg:text-[4rem]">
                <MaskedLineReveal
                  lines={['Precision steel', 'engineered for', 'permanent fit.']}
                  delayOffset={0.04}
                />
              </h1>

              <motion.p
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, delay: 0.2, ease: ARCH_EASE}}
                className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0] sm:text-base"
              >
                Zekaryas General Metal Works fabricates structural roof trusses, perimeter gates,
                reinforced security doors, architectural window mullions, and on-site weld repairs.
                Inspect animated assemblies in 3D or configure specs straight to Email and Telegram.
              </motion.p>

              <motion.div
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, delay: 0.28, ease: ARCH_EASE}}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <MagneticButton
                  onClick={onRequestQuote}
                  className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-[2px] bg-[#111111] px-6 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] transition-colors duration-150 hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
                >
                  Request Project Quote
                  <ArrowRight className="h-4 w-4 text-[#C85A17] transition-transform duration-150 group-hover:translate-x-0.5" />
                </MagneticButton>

                <a
                  href="#configurator"
                  className="inline-flex min-h-[48px] items-center rounded-[2px] border border-[#D8D8D2] bg-transparent px-5 py-3 font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.12em] text-[#111111] transition-colors duration-150 hover:border-[#111111] hover:bg-[#ECECE7] dark:border-[#2D2D29] dark:text-[#F4F4F1] dark:hover:border-[#F4F4F1] dark:hover:bg-[#1B1B19] whitespace-nowrap shrink-0"
                >
                  Cost Configurator
                </a>
              </motion.div>
            </div>

            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{duration: 0.45, delay: 0.34, ease: ARCH_EASE}}
              className="mt-10 grid grid-cols-1 border border-[#D8D8D2] divide-y divide-[#D8D8D2] dark:border-[#2D2D29] dark:divide-[#2D2D29] sm:grid-cols-3 sm:divide-y-0 sm:divide-x"
            >
              <div className="p-3.5">
                <div className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#66665E] dark:text-[#8C8C84]">
                  Workshop Line
                </div>
                <a
                  href={WORKSHOP_CONTACT.phoneHref}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] tabular-nums hover:text-[#C85A17] dark:text-[#F4F4F1]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#66665E] dark:text-[#8C8C84]" />
                  {WORKSHOP_CONTACT.phoneDisplay}
                </a>
              </div>

              <div className="p-3.5">
                <div className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#66665E] dark:text-[#8C8C84]">
                  Telegram Alert
                </div>
                <a
                  href={WORKSHOP_CONTACT.telegramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:text-[#C85A17] dark:text-[#F4F4F1]"
                >
                  <Send className="h-3.5 w-3.5 text-[#66665E] dark:text-[#8C8C84]" />
                  {WORKSHOP_CONTACT.telegramHandle}
                </a>
              </div>

              <div className="p-3.5">
                <div className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#66665E] dark:text-[#8C8C84]">
                  Studio Email
                </div>
                <a
                  href={`mailto:${WORKSHOP_CONTACT.email}`}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:text-[#C85A17] dark:text-[#F4F4F1] truncate max-w-full"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#66665E] dark:text-[#8C8C84]" />
                  <span className="truncate">{WORKSHOP_CONTACT.email}</span>
                </a>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, delay: 0.12, ease: ARCH_EASE}}
            className="flex flex-col lg:col-span-6"
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-3">
              <span className="font-[family-name:var(--font-mono)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                Cantilever Gate · 5,400 × 2,200 mm
              </span>

              <div className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                <button
                  type="button"
                  onClick={() => setHeroView('3d')}
                  className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    heroView === '3d'
                      ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                      : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                  }`}
                >
                  <Box className="h-3 w-3" />
                  3D View
                </button>
                <button
                  type="button"
                  onClick={() => setHeroView('2d')}
                  className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    heroView === '2d'
                      ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                      : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  2D CAD
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-[360px]">
              {heroView === '3d' ? (
                <Metalwork3DViewer
                  category="Sliding Gate"
                  material="Hollow Steel Tube"
                  thickness="3.0 mm"
                  finish="Zinc Epoxy + Enamel"
                  width={5.4}
                  height={2.2}
                  surfaceTone="auto"
                  className="h-full min-h-[380px]"
                />
              ) : (
                <HeroWorkshopSchematic />
              )}
            </div>
          </motion.div>
        </div>

        {/* Border-Collapsed Architectural Telemetry Bar */}
        <div className="mt-12 grid grid-cols-1 border border-[#D8D8D2] bg-[#F4F4F1] divide-y divide-[#D8D8D2] dark:border-[#2D2D29] dark:bg-[#111111] dark:divide-[#2D2D29] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
          {WORKSHOP_METRICS.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.38, delay: idx * 0.06, ease: ARCH_EASE}}
              className="p-6"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.04em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                  {metric.value}
                </div>
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#C85A17] tabular-nums">
                  0{idx + 1}
                </span>
              </div>
              <div className="mt-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111111] dark:text-[#F4F4F1]">
                {metric.label}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#585852] dark:text-[#A8A8A0]">
                {metric.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
