import {useState} from 'react';
import {AnimatePresence, LayoutGroup, motion} from 'motion/react';
import {
  ArrowUpRight,
  Box,
  Building2,
  Grid2x2,
  Hammer,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {SERVICES} from '../data/workshopData.ts';
import type {BlueprintVariant, ServiceName} from '../data/workshopData.ts';
import {ARCH_EASE, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';
import {Metalwork3DViewer} from './Metalwork3DViewer.tsx';
import type {ViewerCategory} from './Metalwork3DViewer.tsx';
import {MetalworkBlueprint} from './MetalworkBlueprint.tsx';

interface ServicesSectionProps {
  onSelectService: (service: ServiceName) => void;
}

const SERVICE_META: Record<
  ServiceName,
  {
    code: string;
    Icon: typeof Hammer;
    viewerCategory: ViewerCategory;
    blueprint: BlueprintVariant;
    width: number;
    height: number;
    caption: string;
  }
> = {
  'Metal Fabrication': {
    code: 'FABRICATION',
    Icon: Hammer,
    viewerCategory: 'Metal Fabrication',
    blueprint: 'steel-staircase',
    width: 2.4,
    height: 1.6,
    caption: 'ASSY-01 — WELDED BRACKET, BASEPLATE & MACHINED CROSS-SHAFT',
  },
  'Custom Structure Creation': {
    code: 'STRUCTURES',
    Icon: Building2,
    viewerCategory: 'Shade Structure',
    blueprint: 'roof-truss',
    width: 5.4,
    height: 3.2,
    caption: 'ASSY-02 — CLEAR-SPAN WARREN TRUSS & COLUMN PORTAL FRAME',
  },
  'Security Doors & Gates': {
    code: 'DOORS & GATES',
    Icon: ShieldCheck,
    viewerCategory: 'Sliding Gate',
    blueprint: 'sliding-gate',
    width: 4.5,
    height: 2.2,
    caption: 'ASSY-03 — MOTOR-READY PERIMETER SLIDING GATE & V-TRACK',
  },
  'Window Frames': {
    code: 'FENESTRATION',
    Icon: Grid2x2,
    viewerCategory: 'Window Grille',
    blueprint: 'window-mullion',
    width: 2.4,
    height: 1.6,
    caption: 'ASSY-04 — MULTI-BAY COLD-ROLLED STEEL MULLION CASEMENT',
  },
  'Repair & Restoration': {
    code: 'RESTORATION',
    Icon: Wrench,
    viewerCategory: 'Repair & Restoration',
    blueprint: 'industrial-repair',
    width: 2.0,
    height: 2.2,
    caption: 'ASSY-05 — STRUCTURAL COLUMN SPLICE & BOLTED GUSSET REPAIR',
  },
};

export function ServicesSection({onSelectService}: ServicesSectionProps) {
  const [activeServiceName, setActiveServiceName] = useState<ServiceName>('Metal Fabrication');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const activeService =
    SERVICES.find((item) => item.title === activeServiceName) ?? SERVICES[0];
  const meta = SERVICE_META[activeService.title];

  return (
    <section
      id="services"
      className="border-b border-[#D8D8D2] bg-[#ECECE7] py-16 text-[#111111] transition-colors duration-200 dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#F4F4F1] lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <SectionIndex index="02" label="CAPABILITIES INDEX" />
            <h2 className="mt-4 text-balance font-[family-name:var(--font-display)] text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-4xl lg:text-[2.75rem]">
              <MaskedLineReveal
                inView
                lines={['Five steel disciplines,', 'live in 3D inspection.']}
              />
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
            Select any workshop discipline below to inspect its animated 3D structural assembly,
            explode subcomponents, hover steel sections, or switch to 2D CAD elevations.
          </p>
        </div>

        {/* Border-Collapsed Architectural Split-Screen Index */}
        <LayoutGroup id="services-split-index">
          <div className="mt-10 grid grid-cols-1 border border-[#D8D8D2] dark:border-[#2D2D29] lg:grid-cols-12 lg:items-start">
            {/* Left Discipline Index */}
            <div
              className="divide-y divide-[#D8D8D2] border-b border-[#D8D8D2] dark:divide-[#2D2D29] dark:border-[#2D2D29] lg:col-span-5 lg:border-r lg:border-b-0"
              role="tablist"
              aria-label="Workshop services"
            >
              {SERVICES.map((service) => {
                const isSelected = service.title === activeService.title;
                const sMeta = SERVICE_META[service.title];
                const Icon = sMeta.Icon;

                return (
                  <button
                    key={service.number}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveServiceName(service.title)}
                    onFocus={() => setActiveServiceName(service.title)}
                    onClick={() => setActiveServiceName(service.title)}
                    className={`relative block w-full p-5 text-left transition-colors duration-150 sm:p-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C85A17] ${
                      isSelected
                        ? 'bg-[#F4F4F1] dark:bg-[#1B1B19]'
                        : 'bg-[#ECECE7] hover:bg-[#F0F0EB] dark:bg-[#111111] dark:hover:bg-[#171715]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="service-laser-line"
                        transition={{duration: 0.24, ease: ARCH_EASE}}
                        className="absolute inset-y-0 left-0 w-[3px] bg-[#C85A17]"
                        aria-hidden="true"
                      />
                    )}

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isSelected ? 'text-[#C85A17]' : 'text-[#585852] dark:text-[#787872]'
                          }`}
                        />
                        <span
                          className={`font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] tabular-nums ${
                            isSelected ? 'text-[#C85A17]' : 'text-[#585852] dark:text-[#787872]'
                          }`}
                        >
                          {service.number}. {sMeta.code}
                        </span>
                      </div>

                      <span className="shrink-0 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#6E6E66] tabular-nums dark:text-[#8C8C84]">
                        {service.typicalTurnaround}
                      </span>
                    </div>

                    <div className="mt-2.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]">
                      {service.title}
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                      {service.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Live Sticky 3D Stage & Engineering Readout */}
            <div className="flex flex-col justify-between bg-[#F4F4F1] dark:bg-[#141412] lg:sticky lg:top-20 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D8D2] px-6 py-4 dark:border-[#2D2D29]">
                <div>
                  <div className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#C85A17] tabular-nums">
                    {activeService.number}. {meta.code} · LEAD {activeService.typicalTurnaround.toUpperCase()}
                  </div>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]">
                    {activeService.title}
                  </h3>
                </div>

                <div className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-[#C85A17] text-white'
                        : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    <Box className="h-3 w-3" />
                    3D PBR
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      viewMode === '2d'
                        ? 'bg-[#C85A17] text-white'
                        : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    2D CAD
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                {viewMode === '3d' ? (
                  <Metalwork3DViewer
                    category={meta.viewerCategory}
                    material="Hollow Steel Tube"
                    thickness="3.0 mm"
                    finish="Zinc Epoxy + Enamel"
                    width={meta.width}
                    height={meta.height}
                    surfaceTone="auto"
                    className="h-[320px]"
                  />
                ) : (
                  <div className="h-[320px] overflow-hidden rounded-[2px] border border-[#D8D8D2] bg-[#141412] dark:border-[#2D2D29]">
                    <MetalworkBlueprint variant={meta.blueprint} className="h-full w-full" />
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.number}
                    initial={{opacity: 0, y: 8}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -6}}
                    transition={{duration: 0.22, ease: ARCH_EASE}}
                    className="mt-5"
                  >
                    <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                      {meta.caption}
                    </div>

                    <dl className="mt-4 grid grid-cols-1 divide-y divide-[#D8D8D2] border border-[#D8D8D2] text-xs dark:divide-[#2D2D29] dark:border-[#2D2D29] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="p-3.5">
                        <dt className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                          Standard Materials
                        </dt>
                        <dd className="mt-1.5 leading-relaxed text-[#111111] dark:text-[#F4F4F1]">
                          {activeService.materials}
                        </dd>
                      </div>
                      <div className="p-3.5">
                        <dt className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                          Protective Finish
                        </dt>
                        <dd className="mt-1.5 leading-relaxed text-[#111111] dark:text-[#F4F4F1]">
                          {activeService.finishOptions}
                        </dd>
                      </div>
                    </dl>

                    <ul className="mt-4 space-y-1.5 text-xs text-[#4A4A45] dark:text-[#D8D8D2]">
                      {activeService.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-[family-name:var(--font-mono)] text-[#C85A17]"
                          >
                            +
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex items-center justify-end border-t border-[#D8D8D2] pt-5 dark:border-[#2D2D29]">
                      <button
                        type="button"
                        onClick={() => onSelectService(activeService.title)}
                        className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-[2px] bg-[#111111] px-5 py-2.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] transition-colors duration-150 hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
                      >
                        Quote {activeService.title}
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#C85A17] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
