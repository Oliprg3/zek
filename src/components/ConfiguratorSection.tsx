import {useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {ArrowRight, Box, Layers, RotateCcw} from 'lucide-react';
import type {ServiceName} from '../data/workshopData.ts';
import {ARCH_EASE, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';
import {Metalwork3DViewer} from './Metalwork3DViewer.tsx';

export type ConfigCategory =
  | 'Sliding Gate'
  | 'Security Door'
  | 'Window Grille'
  | 'Shade Structure';

export type ConfigMaterial =
  | 'Hollow Steel Tube'
  | 'Sheet Metal & Plate'
  | 'Wrought Iron Bar';

export type ConfigThickness = '1.5 mm' | '2.0 mm' | '3.0 mm' | '4.5 mm';

export type ConfigFinish =
  | 'Red Oxide Primer'
  | 'Zinc Epoxy + Enamel'
  | 'Powder Coat Matte';

export interface ConfiguratorTransferPayload {
  service: ServiceName;
  dimensions: string;
  estimateSummary: string;
  details: string;
}

interface ConfiguratorSectionProps {
  onSendToInquiry: (payload: ConfiguratorTransferPayload) => void;
}

interface CategorySpec {
  label: ConfigCategory;
  serviceMap: ServiceName;
  defaultW: number;
  defaultH: number;
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
  heightLabel: string;
  baseRatePerSqmEtb: number;
  baseKgPerSqm: number;
  leadDaysBase: number;
}

const CATEGORY_SPECS: Record<ConfigCategory, CategorySpec> = {
  'Sliding Gate': {
    label: 'Sliding Gate',
    serviceMap: 'Security Doors & Gates',
    defaultW: 4.5,
    defaultH: 2.2,
    minW: 2.0,
    maxW: 8.0,
    minH: 1.4,
    maxH: 3.2,
    heightLabel: 'Height',
    baseRatePerSqmEtb: 4900,
    baseKgPerSqm: 22,
    leadDaysBase: 8,
  },
  'Security Door': {
    label: 'Security Door',
    serviceMap: 'Security Doors & Gates',
    defaultW: 1.2,
    defaultH: 2.2,
    minW: 0.8,
    maxW: 2.6,
    minH: 1.8,
    maxH: 3.0,
    heightLabel: 'Height',
    baseRatePerSqmEtb: 7200,
    baseKgPerSqm: 31,
    leadDaysBase: 6,
  },
  'Window Grille': {
    label: 'Window Grille',
    serviceMap: 'Window Frames',
    defaultW: 1.8,
    defaultH: 1.4,
    minW: 0.5,
    maxW: 4.0,
    minH: 0.5,
    maxH: 2.8,
    heightLabel: 'Height',
    baseRatePerSqmEtb: 4100,
    baseKgPerSqm: 18,
    leadDaysBase: 5,
  },
  'Shade Structure': {
    label: 'Shade Structure',
    serviceMap: 'Custom Structure Creation',
    defaultW: 5.0,
    defaultH: 3.2,
    minW: 2.0,
    maxW: 10.0,
    minH: 2.0,
    maxH: 6.0,
    heightLabel: 'Span / Depth',
    baseRatePerSqmEtb: 4400,
    baseKgPerSqm: 20,
    leadDaysBase: 10,
  },
};

const MATERIAL_MULTIPLIER: Record<
  ConfigMaterial,
  {cost: number; weight: number; note: string}
> = {
  'Hollow Steel Tube': {
    cost: 1.0,
    weight: 1.0,
    note: 'Rectangular & square hollow section frame',
  },
  'Sheet Metal & Plate': {
    cost: 1.22,
    weight: 1.28,
    note: 'Folded steel sheet skinning & privacy plate',
  },
  'Wrought Iron Bar': {
    cost: 1.34,
    weight: 1.46,
    note: 'Solid square & forged architectural bar infill',
  },
};

const THICKNESS_MULTIPLIER: Record<
  ConfigThickness,
  {cost: number; weight: number; grade: string}
> = {
  '1.5 mm': {cost: 0.84, weight: 0.78, grade: 'Light architectural'},
  '2.0 mm': {cost: 1.0, weight: 1.0, grade: 'Standard residential'},
  '3.0 mm': {cost: 1.32, weight: 1.42, grade: 'Heavy commercial'},
  '4.5 mm': {cost: 1.68, weight: 1.95, grade: 'Structural load-bearing'},
};

const FINISH_MULTIPLIER: Record<ConfigFinish, number> = {
  'Red Oxide Primer': 1.0,
  'Zinc Epoxy + Enamel': 1.12,
  'Powder Coat Matte': 1.24,
};

const ETB_PER_USD = 124;

function roundNearest(val: number, step: number): number {
  return Math.round(val / step) * step;
}

export function ConfiguratorSection({onSendToInquiry}: ConfiguratorSectionProps) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [category, setCategory] = useState<ConfigCategory>('Sliding Gate');
  const [material, setMaterial] = useState<ConfigMaterial>('Hollow Steel Tube');
  const [thickness, setThickness] = useState<ConfigThickness>('2.0 mm');
  const [finish, setFinish] = useState<ConfigFinish>('Zinc Epoxy + Enamel');
  const [width, setWidth] = useState<number>(CATEGORY_SPECS['Sliding Gate'].defaultW);
  const [height, setHeight] = useState<number>(CATEGORY_SPECS['Sliding Gate'].defaultH);
  const [currency, setCurrency] = useState<'ETB' | 'USD'>('ETB');

  const spec = CATEGORY_SPECS[category];

  const handleCategoryChange = (next: ConfigCategory) => {
    const nextSpec = CATEGORY_SPECS[next];
    setCategory(next);
    setWidth(nextSpec.defaultW);
    setHeight(nextSpec.defaultH);
  };

  const handleReset = () => {
    setCategory('Sliding Gate');
    setMaterial('Hollow Steel Tube');
    setThickness('2.0 mm');
    setFinish('Zinc Epoxy + Enamel');
    setWidth(CATEGORY_SPECS['Sliding Gate'].defaultW);
    setHeight(CATEGORY_SPECS['Sliding Gate'].defaultH);
  };

  const estimate = useMemo(() => {
    const clampedW = Math.min(spec.maxW, Math.max(spec.minW, width));
    const clampedH = Math.min(spec.maxH, Math.max(spec.minH, height));
    const area = clampedW * clampedH;

    const mat = MATERIAL_MULTIPLIER[material];
    const thk = THICKNESS_MULTIPLIER[thickness];
    const fin = FINISH_MULTIPLIER[finish];

    const rawWeight = area * spec.baseKgPerSqm * mat.weight * thk.weight;
    const minWeight = Math.max(12, Math.round(rawWeight * 0.92));
    const maxWeight = Math.max(minWeight + 4, Math.round(rawWeight * 1.08));

    const hardwareAllowance =
      category === 'Sliding Gate'
        ? 5500
        : category === 'Security Door'
          ? 4200
          : category === 'Shade Structure'
            ? 6800
            : 1800;

    const midCostEtb =
      area * spec.baseRatePerSqmEtb * mat.cost * thk.cost * fin + hardwareAllowance;

    const lowEtb = roundNearest(midCostEtb * 0.91, 500);
    const highEtb = roundNearest(midCostEtb * 1.1, 500);

    const lowUsd = roundNearest(lowEtb / ETB_PER_USD, 10);
    const highUsd = roundNearest(highEtb / ETB_PER_USD, 10);

    const extraDays =
      (thickness === '3.0 mm' || thickness === '4.5 mm' ? 2 : 0) +
      (area > 12 ? 3 : area > 6 ? 1 : 0);
    const leadDaysMin = spec.leadDaysBase + extraDays;
    const leadDaysMax = leadDaysMin + 3;

    const recommendedProfile =
      category === 'Shade Structure'
        ? `80×40×${thickness} Truss Chord & Columns`
        : category === 'Window Grille'
          ? `30×20×${thickness} Perimeter + 14mm Infill`
          : category === 'Security Door'
            ? `50×50×${thickness} Frame + Concealed Hinges`
            : `60×40×${thickness} Outer Frame & V-Track`;

    return {
      clampedW,
      clampedH,
      area: area.toFixed(2),
      minWeight,
      maxWeight,
      lowEtb,
      highEtb,
      lowUsd,
      highUsd,
      leadDays: `${leadDaysMin}–${leadDaysMax} days`,
      recommendedProfile,
      gradeLabel: thk.grade,
    };
  }, [category, material, thickness, finish, width, height, spec]);

  const handleDispatchSpecs = () => {
    const priceLabel =
      currency === 'ETB'
        ? `ETB ${estimate.lowEtb.toLocaleString()} – ${estimate.highEtb.toLocaleString()}`
        : `$${estimate.lowUsd.toLocaleString()} – $${estimate.highUsd.toLocaleString()} USD`;

    const dimensionsText = `${estimate.clampedW.toFixed(1)}m × ${estimate.clampedH.toFixed(1)}m ${category}`;
    const estimateSummary = `${category} | ${material} (${thickness}) | Est. ${estimate.minWeight}–${estimate.maxWeight} kg | ${priceLabel}`;
    const detailsText = [
      `Configured Specification: ${category}`,
      `Dimensions: ${estimate.clampedW.toFixed(1)}m wide × ${estimate.clampedH.toFixed(1)}m (${estimate.area} m²)`,
      `Material & Gauge: ${material}, ${thickness} wall (${estimate.gradeLabel})`,
      `Surface Finish: ${finish}`,
      `Estimated Steel Weight: ~${estimate.minWeight}–${estimate.maxWeight} kg`,
      `Rough Ballpark Range: ${priceLabel}`,
      ``,
      `Additional site notes: `,
    ].join('\n');

    onSendToInquiry({
      service: spec.serviceMap,
      dimensions: dimensionsText,
      estimateSummary,
      details: detailsText,
    });
  };

  return (
    <section
      id="configurator"
      className="border-b border-[#D8D8D2] bg-[#F4F4F1] py-16 transition-colors duration-200 dark:border-[#2D2D29] dark:bg-[#111111] lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <SectionIndex index="03" label="PARAMETRIC CONFIGURATOR" />
            <h2 className="mt-4 text-balance font-[family-name:var(--font-display)] text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-4xl">
              <MaskedLineReveal
                inView
                lines={['Configure gate, door,', 'window, or shade frame.']}
              />
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
              Preview dimensions in animated 3D or 2D CAD elevation, adjust steel gauge and finish,
              and transfer exact engineering specs into our quote dispatcher.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] px-4 py-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111] transition-colors duration-150 hover:border-[#111111] hover:bg-white dark:border-[#2D2D29] dark:bg-[#1B1B19] dark:text-[#F4F4F1] dark:hover:border-[#F4F4F1] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Specs
          </button>
        </div>

        {/* Border-Collapsed Architectural Configurator Grid */}
        <div className="mt-10 grid grid-cols-1 border border-[#D8D8D2] dark:border-[#2D2D29] lg:grid-cols-12 lg:items-stretch">
          {/* Left Parameter Controls */}
          <div className="flex flex-col justify-between border-b border-[#D8D8D2] bg-[#ECECE7] p-6 dark:border-[#2D2D29] dark:bg-[#161614] sm:p-8 lg:col-span-6 lg:border-r lg:border-b-0">
            <div className="space-y-6">
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                  01. Structure Category
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {(Object.keys(CATEGORY_SPECS) as ConfigCategory[]).map((cat) => {
                    const active = category === cat;
                    return (
                      <motion.button
                        key={cat}
                        type="button"
                        whileTap={{scale: 0.99}}
                        onClick={() => handleCategoryChange(cat)}
                        className={`relative min-h-[44px] rounded-[2px] border px-3.5 py-2 text-left text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-[#F4F4F1] dark:border-[#C85A17] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'border-[#D8D8D2] bg-[#F4F4F1] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#D8D8D2] dark:hover:border-[#F4F4F1]'
                        }`}
                      >
                        {cat}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                  02. Material Construction
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {(Object.keys(MATERIAL_MULTIPLIER) as ConfigMaterial[]).map((mat) => {
                    const active = material === mat;
                    return (
                      <motion.button
                        key={mat}
                        type="button"
                        whileTap={{scale: 0.99}}
                        onClick={() => setMaterial(mat)}
                        className={`min-h-[44px] rounded-[2px] border px-3 py-2 text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[#111111] bg-[#111111] font-semibold text-[#F4F4F1] dark:border-[#C85A17] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'border-[#D8D8D2] bg-[#F4F4F1] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#D8D8D2] dark:hover:border-[#F4F4F1]'
                        }`}
                      >
                        {mat}
                      </motion.button>
                    );
                  })}
                </div>
                <p className="mt-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#585852] dark:text-[#8C8C84]">
                  {MATERIAL_MULTIPLIER[material].note}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                    03. Steel Wall Thickness
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                    {THICKNESS_MULTIPLIER[thickness].grade}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {(Object.keys(THICKNESS_MULTIPLIER) as ConfigThickness[]).map((thk) => {
                    const active = thickness === thk;
                    return (
                      <button
                        key={thk}
                        type="button"
                        onClick={() => setThickness(thk)}
                        className={`min-h-[42px] rounded-[2px] border px-2 py-2 font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] tabular-nums transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-[#F4F4F1] dark:border-[#C85A17] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'border-[#D8D8D2] bg-[#F4F4F1] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#D8D8D2] dark:hover:border-[#F4F4F1]'
                        }`}
                      >
                        {thk}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 border-t border-[#D8D8D2] pt-5 dark:border-[#2D2D29] sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="cfg-width"
                      className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]"
                    >
                      04. Width (M)
                    </label>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#C85A17] tabular-nums">
                      {estimate.clampedW.toFixed(1)} M
                    </span>
                  </div>
                  <input
                    id="cfg-width"
                    type="range"
                    min={spec.minW}
                    max={spec.maxW}
                    step={0.1}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="arch-slider mt-3.5 w-full"
                  />
                  <div className="mt-2 flex justify-between font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#6E6E66] tabular-nums dark:text-[#8C8C84]">
                    <span>{spec.minW.toFixed(1)}M</span>
                    <span>{spec.maxW.toFixed(1)}M</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="cfg-height"
                      className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]"
                    >
                      05. {spec.heightLabel} (M)
                    </label>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#C85A17] tabular-nums">
                      {estimate.clampedH.toFixed(1)} M
                    </span>
                  </div>
                  <input
                    id="cfg-height"
                    type="range"
                    min={spec.minH}
                    max={spec.maxH}
                    step={0.1}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="arch-slider mt-3.5 w-full"
                  />
                  <div className="mt-2 flex justify-between font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#6E6E66] tabular-nums dark:text-[#8C8C84]">
                    <span>{spec.minH.toFixed(1)}M</span>
                    <span>{spec.maxH.toFixed(1)}M</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                  06. Protective Coating
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {(Object.keys(FINISH_MULTIPLIER) as ConfigFinish[]).map((fin) => {
                    const active = finish === fin;
                    return (
                      <button
                        key={fin}
                        type="button"
                        onClick={() => setFinish(fin)}
                        className={`min-h-[42px] rounded-[2px] border px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[#111111] bg-[#111111] font-semibold text-[#F4F4F1] dark:border-[#C85A17] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'border-[#D8D8D2] bg-[#F4F4F1] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#D8D8D2] dark:hover:border-[#F4F4F1]'
                        }`}
                      >
                        {fin}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Live 3D / CAD Preview + Estimate Ledger */}
          <div className="flex flex-col justify-between bg-[#F4F4F1] dark:bg-[#111111] lg:col-span-6">
            <div className="border-b border-[#D8D8D2] p-5 dark:border-[#2D2D29] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                  <span className="font-semibold text-[#111111] dark:text-[#F4F4F1]">
                    {category}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#C85A17] tabular-nums">{estimate.area} M²</span>
                </div>

                <div className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                        : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    <Box className="h-3 w-3" />
                    3D Model
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className={`inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      viewMode === '2d'
                        ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                        : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    2D CAD
                  </button>
                </div>
              </div>

              <div className="mt-4">
                {viewMode === '3d' ? (
                  <Metalwork3DViewer
                    category={category}
                    material={material}
                    thickness={thickness}
                    finish={finish}
                    width={estimate.clampedW}
                    height={estimate.clampedH}
                    surfaceTone="auto"
                    className="h-[260px]"
                  />
                ) : (
                  <ParametricElevationPreview
                    category={category}
                    material={material}
                    thickness={thickness}
                    width={estimate.clampedW}
                    height={estimate.clampedH}
                  />
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between bg-[#F4F4F1] p-6 dark:bg-[#111111] sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#585852] dark:text-[#A8A8A0]">
                    ESTIMATED FABRICATION RANGE
                  </span>
                  <div className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                    {(['ETB', 'USD'] as const).map((unit) => (
                      <button
                        key={unit}
                        type="button"
                        onClick={() => setCurrency(unit)}
                        className={`rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          currency === unit
                            ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                        }`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.div
                  key={`${estimate.lowEtb}-${estimate.highEtb}-${currency}`}
                  initial={{opacity: 0.65, y: 4}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.18, ease: ARCH_EASE}}
                  className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.04em] text-[#111111] tabular-nums dark:text-[#F4F4F1] sm:text-4xl"
                >
                  {currency === 'ETB'
                    ? `ETB ${estimate.lowEtb.toLocaleString()} – ${estimate.highEtb.toLocaleString()}`
                    : `$${estimate.lowUsd.toLocaleString()} – $${estimate.highUsd.toLocaleString()}`}
                </motion.div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#585852] dark:text-[#A8A8A0]">
                  Ballpark steel, fabrication labor, and {finish.toLowerCase()} allowance. Confirmed
                  upon on-site field check.
                </p>

                <dl className="mt-5 grid grid-cols-2 divide-y divide-[#D8D8D2] border border-[#D8D8D2] dark:divide-[#2D2D29] dark:border-[#2D2D29]">
                  <div className="border-r border-[#D8D8D2] p-3.5 dark:border-[#2D2D29]">
                    <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                      Rough Steel Weight
                    </dt>
                    <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                      {estimate.minWeight}–{estimate.maxWeight} KG
                    </dd>
                  </div>
                  <div className="p-3.5">
                    <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                      Estimated Lead Time
                    </dt>
                    <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                      {estimate.leadDays}
                    </dd>
                  </div>
                  <div className="col-span-2 bg-[#ECECE7] p-3.5 dark:bg-[#161614]">
                    <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                      Recommended Section
                    </dt>
                    <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                      {estimate.recommendedProfile}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6">
                <motion.button
                  type="button"
                  whileTap={{scale: 0.99}}
                  onClick={handleDispatchSpecs}
                  className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-[2px] bg-[#111111] px-5 py-3 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] transition-colors hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
                >
                  Send These Specs to Email &amp; Telegram Form
                  <ArrowRight className="h-4 w-4 text-[#C85A17] transition-transform duration-150 group-hover:translate-x-0.5" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface PreviewProps {
  category: ConfigCategory;
  material: ConfigMaterial;
  thickness: ConfigThickness;
  width: number;
  height: number;
}

function ParametricElevationPreview({
  category,
  material,
  thickness,
  width,
  height,
}: PreviewProps) {
  const maxBoxW = 320;
  const maxBoxH = 160;
  const ratio = width / Math.max(0.4, height);

  let drawW = maxBoxW;
  let drawH = drawW / ratio;
  if (drawH > maxBoxH) {
    drawH = maxBoxH;
    drawW = drawH * ratio;
  }

  const originX = (440 - drawW) / 2;
  const originY = (210 - drawH) / 2;
  const strokeW =
    thickness === '4.5 mm' ? 3.2 : thickness === '3.0 mm' ? 2.6 : thickness === '2.0 mm' ? 2 : 1.5;
  const barCount = Math.max(4, Math.min(20, Math.round(drawW / 18)));
  const isSheet = material === 'Sheet Metal & Plate';
  const isWrought = material === 'Wrought Iron Bar';

  return (
    <svg
      viewBox="0 0 440 236"
      className="h-[260px] w-full rounded-[2px] border border-[#D8D8D2] bg-[#141412] dark:border-[#2D2D29]"
      role="img"
      aria-label={`Live elevation drawing for ${width.toFixed(1)}m by ${height.toFixed(1)}m ${category}`}
    >
      <defs>
        <pattern id="cfg-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(216,216,210,0.07)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="440" height="236" fill="url(#cfg-grid)" />

      <line
        x1="40"
        y1={originY + drawH + 2}
        x2="400"
        y2={originY + drawH + 2}
        stroke="#6E6E66"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {category === 'Sliding Gate' && (
        <g>
          <rect
            x={originX}
            y={originY}
            width={drawW}
            height={drawH}
            fill={isSheet ? 'rgba(42,42,38,0.85)' : 'rgba(17,17,17,0.75)'}
            stroke="#F4F4F1"
            strokeWidth={strokeW}
          />
          {!isSheet &&
            Array.from({length: barCount - 1}).map((_, i) => {
              const bx = originX + ((i + 1) * drawW) / barCount;
              return (
                <line
                  key={bx}
                  x1={bx}
                  y1={originY + 3}
                  x2={bx}
                  y2={originY + drawH - 3}
                  stroke={isWrought ? '#C85A17' : '#A8A8A0'}
                  strokeWidth={isWrought ? 1.8 : 1.2}
                />
              );
            })}
          <rect
            x={originX + 2}
            y={originY + drawH * 0.68}
            width={drawW - 4}
            height={drawH * 0.31}
            fill="rgba(28,28,26,0.92)"
            stroke="#6E6E66"
            strokeWidth="1"
          />
          <circle cx={originX + drawW * 0.14} cy={originY + drawH + 3} r="3.5" fill="#C85A17" />
          <circle cx={originX + drawW * 0.86} cy={originY + drawH + 3} r="3.5" fill="#C85A17" />
        </g>
      )}

      {category === 'Security Door' && (
        <g>
          <rect
            x={originX}
            y={originY}
            width={drawW}
            height={drawH}
            fill={isSheet ? 'rgba(42,42,38,0.9)' : 'rgba(17,17,17,0.85)'}
            stroke="#F4F4F1"
            strokeWidth={strokeW}
          />
          {width >= 1.4 && (
            <line
              x1={originX + drawW / 2}
              y1={originY}
              x2={originX + drawW / 2}
              y2={originY + drawH}
              stroke="#A8A8A0"
              strokeWidth="1.6"
            />
          )}
          <rect
            x={originX + drawW * 0.14}
            y={originY + drawH * 0.12}
            width={drawW * 0.72}
            height={drawH * 0.34}
            fill="rgba(200,90,23,0.12)"
            stroke={isWrought ? '#C85A17' : '#6E6E66'}
            strokeWidth="1.2"
          />
          <rect
            x={originX + drawW * 0.14}
            y={originY + drawH * 0.54}
            width={drawW * 0.72}
            height={drawH * 0.34}
            fill="none"
            stroke="#6E6E66"
            strokeWidth="1.2"
          />
          <rect
            x={width >= 1.4 ? originX + drawW / 2 - 9 : originX + drawW - 14}
            y={originY + drawH * 0.48}
            width="6"
            height="16"
            fill="#C85A17"
          />
        </g>
      )}

      {category === 'Window Grille' && (
        <g>
          <rect
            x={originX}
            y={originY}
            width={drawW}
            height={drawH}
            fill="rgba(216,216,210,0.08)"
            stroke="#F4F4F1"
            strokeWidth={strokeW}
          />
          {Array.from({length: Math.max(2, Math.round(width * 2))}).map((_, i, arr) => {
            const bx = originX + ((i + 1) * drawW) / (arr.length + 1);
            return (
              <line
                key={bx}
                x1={bx}
                y1={originY}
                x2={bx}
                y2={originY + drawH}
                stroke={isWrought ? '#C85A17' : '#A8A8A0'}
                strokeWidth="1.4"
              />
            );
          })}
          {Array.from({length: Math.max(1, Math.round(height))}).map((_, i, arr) => {
            const by = originY + ((i + 1) * drawH) / (arr.length + 1);
            return (
              <line
                key={by}
                x1={originX}
                y1={by}
                x2={originX + drawW}
                y2={by}
                stroke="#A8A8A0"
                strokeWidth="1.4"
              />
            );
          })}
        </g>
      )}

      {category === 'Shade Structure' && (
        <g>
          <polygon
            points={`${originX},${originY + 26} ${originX + drawW},${originY} ${originX + drawW},${originY + 26}`}
            fill="rgba(200,90,23,0.18)"
            stroke="#C85A17"
            strokeWidth={strokeW}
          />
          {Array.from({length: Math.max(4, Math.round(drawW / 32))}).map((_, i, arr) => {
            const x1 = originX + (i * drawW) / arr.length;
            const x2 = originX + ((i + 1) * drawW) / arr.length;
            return (
              <line
                key={x1}
                x1={x1}
                y1={originY + 26}
                x2={x2}
                y2={originY + 26 - ((i + 1) / arr.length) * 26}
                stroke="#C85A17"
                strokeWidth="1.1"
              />
            );
          })}
          <rect
            x={originX + 4}
            y={originY + 26}
            width="10"
            height={Math.max(24, drawH - 26)}
            fill="#1C1C1A"
            stroke="#F4F4F1"
            strokeWidth="1.5"
          />
          <rect
            x={originX + drawW - 14}
            y={originY + 26}
            width="10"
            height={Math.max(24, drawH - 26)}
            fill="#1C1C1A"
            stroke="#F4F4F1"
            strokeWidth="1.5"
          />
        </g>
      )}

      <g fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#F4F4F1">
        <line
          x1={originX}
          y1={originY + drawH + 18}
          x2={originX + drawW}
          y2={originY + drawH + 18}
          stroke="#C85A17"
          strokeWidth="1"
        />
        <text x={220} y={originY + drawH + 31} textAnchor="middle" letterSpacing="1">
          {Math.round(width * 1000).toLocaleString()} MM × {Math.round(height * 1000).toLocaleString()} MM ({thickness.toUpperCase()})
        </text>
      </g>
    </svg>
  );
}
