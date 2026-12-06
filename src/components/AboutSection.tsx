import {motion} from 'motion/react';
import {WORKSHOP_CONTACT} from '../data/workshopData.ts';
import {ARCH_EASE, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';

const WORKSHOP_PILLARS = [
  {
    index: '01',
    code: 'FIELD TOLERANCE',
    title: 'Measured Site Inspection & Shop Drawings',
    description:
      'Every gate, window opening, and structural bay is measured on site before cutting begins so finished steelwork seats cleanly without forced shimming.',
  },
  {
    index: '02',
    code: 'METALLURGY & WELDING',
    title: 'Full-Penetration Welding & Rust Protection',
    description:
      'Joints are jig-clamped for squareness, welded with rated filler wire and electrodes, ground flush at visible seams, and sealed with zinc-rich anti-corrosive primer.',
  },
  {
    index: '03',
    code: 'AUTOMATED INTAKE',
    title: 'Direct Email & Telegram Client Routing',
    description:
      'Website inquiries bypass voicemail delays by formatting your dimensions and scope directly into our workshop email inbox and mobile Telegram alert feed.',
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-[#D8D8D2] bg-[#F4F4F1] py-16 dark:border-[#2D2D29] dark:bg-[#111111] lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionIndex index="01" label="WORKSHOP ETHOS" />

            <h2 className="mt-4 text-balance font-[family-name:var(--font-display)] text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-4xl">
              <MaskedLineReveal
                inView
                lines={['Reliable metalwork', 'built around real', 'timelines.']}
              />
            </h2>

            <motion.p
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.42, delay: 0.1, ease: ARCH_EASE}}
              className="mt-5 text-[15px] leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]"
            >
              Zekaryas General Metal Works serves residential homeowners, commercial builders, and
              industrial facilities with disciplined custom steel fabrication. Our shop combines
              certified welders, precision shearing and bending tooling, and multi-stage corrosion
              protection so every gate, door, window mullion, and roof truss performs under daily
              load.
            </motion.p>

            <motion.div
              initial={{opacity: 0, y: 10}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.25}}
              transition={{duration: 0.4, delay: 0.16, ease: ARCH_EASE}}
              className="mt-8 border border-[#D8D8D2] bg-[#ECECE7] p-5 dark:border-[#2D2D29] dark:bg-[#1A1A18]"
            >
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                Operating Schedule
              </div>
              <div className="mt-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                {WORKSHOP_CONTACT.hours}
              </div>
              <p className="mt-1 text-xs text-[#585852] dark:text-[#8C8C84]">
                {WORKSHOP_CONTACT.location}
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#D8D8D2] divide-y divide-[#D8D8D2] bg-[#F4F4F1] dark:border-[#2D2D29] dark:divide-[#2D2D29] dark:bg-[#141412]">
              {WORKSHOP_PILLARS.map((pillar, idx) => (
                <motion.div
                  key={pillar.index}
                  initial={{opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.2}}
                  transition={{duration: 0.38, delay: idx * 0.08, ease: ARCH_EASE}}
                  className="p-6 sm:p-8"
                >
                  <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17] tabular-nums">
                    {pillar.index}. {pillar.code}
                  </div>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                    {pillar.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
