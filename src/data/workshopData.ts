export type ServiceName =
  | 'Metal Fabrication'
  | 'Custom Structure Creation'
  | 'Security Doors & Gates'
  | 'Window Frames'
  | 'Repair & Restoration';

export type ProjectCategory =
  | 'All Work'
  | 'Gates & Doors'
  | 'Custom Structures'
  | 'Window Frames'
  | 'Repairs';

export interface ServiceItem {
  number: string;
  title: ServiceName;
  summary: string;
  materials: string;
  finishOptions: string;
  typicalTurnaround: string;
  deliverables: string[];
  featured?: boolean;
}

export type BlueprintVariant =
  | 'sliding-gate'
  | 'roof-truss'
  | 'window-mullion'
  | 'steel-staircase'
  | 'security-door'
  | 'industrial-repair';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All Work'>;
  serviceType: ServiceName;
  dimensions: string;
  materialSpec: string;
  finish: string;
  turnaround: string;
  clientType: string;
  summary: string;
  blueprint: BlueprintVariant;
}

export const WORKSHOP_CONTACT = {
  name: 'Zekaryas General Metal Works',
  phoneDisplay: '+251 911 482 910',
  phoneHref: 'tel:+251911482910',
  email: 'workshop@zekaryasmetalworks.com',
  telegramHandle: '@zekaryas_metalworks',
  telegramUrl: 'https://t.me/zekaryas_metalworks',
  hours: 'Mon – Sat · 07:30 – 18:00',
  location: 'Industrial Workshop Zone · Custom Fabrication & On-Site Installation',
};

export const WORKSHOP_METRICS = [
  {
    value: '1.5 mm',
    label: 'Fit Tolerance',
    detail: 'Laser-leveled jig clamping across gate tracks, door reveals, and structural gussets.',
  },
  {
    value: '5',
    label: 'Core Disciplines',
    detail: 'Fabrication, clear-span structures, security entries, fenestration, and restoration.',
  },
  {
    value: '24/7',
    label: 'Work Order Intake',
    detail: 'Automated scope routing to workshop email and Telegram mobile alerts anytime.',
  },
  {
    value: '3-Coat',
    label: 'Rust Protection',
    detail: 'Mill-scale prep, zinc-rich epoxy primer, and architectural enamel or powder coat.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Metal Fabrication',
    summary:
      'Precision cutting, bending, jig-welding, and machined steel assemblies fabricated to shop drawings.',
    materials: 'Mild steel RHS/SHS, flat bar, CNC gusset plates, and solid round shafts',
    finishOptions: 'Zinc-rich epoxy primer, satin polyurethane enamel, or industrial matte black',
    typicalTurnaround: '5–10 days',
    deliverables: [
      'Custom architectural brackets, baseplates, and heavy equipment mounts',
      'Shop-welded steel staircases, landings, and balcony guardrails',
      'Full-penetration MIG/arc welds ground flush on exposed architectural faces',
    ],
    featured: true,
  },
  {
    number: '02',
    title: 'Custom Structure Creation',
    summary:
      'Engineered clear-span roof trusses, warehouse canopies, carports, and mezzanine steel frames.',
    materials: '60×40mm to 100×50mm structural hollow sections, purlins, and anchor baseplates',
    finishOptions: 'Two-coat anti-corrosive zinc phosphate primer + exterior weather topcoat',
    typicalTurnaround: '10–18 days',
    deliverables: [
      'Pre-fabricated Warren roof trusses bolted and welded on site',
      'Commercial loading canopies, solar mounts, and driveway shade structures',
      'Anchor-bolted vertical columns with diagonal wind-bracing struts',
    ],
  },
  {
    number: '03',
    title: 'Security Doors & Gates',
    summary:
      'Motor-ready perimeter sliding gates, double-swing compound gates, and reinforced entry doors.',
    materials: '2.0–4.5mm cold-rolled steel frames, anti-lift V-tracks, and folded sheet skinning',
    finishOptions: 'Textured charcoal powder coat, forge bronze accent, or marine-grade enamel',
    typicalTurnaround: '6–12 days',
    deliverables: [
      'Cantilever and V-track sliding gates balanced for smooth manual or motor travel',
      'Reinforced double-leaf security doors with multi-point deadbolt pockets',
      'Concealed ball-bearing pivot hinges rated for heavy daily cycles',
    ],
  },
  {
    number: '04',
    title: 'Window Frames',
    summary:
      'Slender architectural steel mullions, casement vents, and security grille assemblies for residential and commercial bays.',
    materials: '30×20mm & 40×20mm cold-rolled tubing with 14mm solid square security bars',
    finishOptions: 'Matte anodized charcoal, raw forged bronze enamel, or primer-sealed finish',
    typicalTurnaround: '5–9 days',
    deliverables: [
      'True-square multi-bay window frames ready for single or double glazing beads',
      'Integrated operable casement vents with weather-sealed compression latches',
      'Flush-welded security grilles matched to modern facade proportions',
    ],
  },
  {
    number: '05',
    title: 'Repair & Restoration',
    summary:
      'Mobile on-site structural welding, sagging gate realignment, hinge replacement, and corrosion splicing.',
    materials: '4mm–8mm splice reinforcement plates, replacement V-rollers, and heavy barrel hinges',
    finishOptions: 'Wire-wheel rust removal, rust converter treatment, and matched topcoat touch-up',
    typicalTurnaround: '1–4 days',
    deliverables: [
      'On-site mobile welding for damaged structural columns, gates, and railings',
      'V-track leveling, roller bearing swaps, and mortise lock housing rebuilds',
      'Structural splice-plate reinforcement for rusted or impacted steel members',
    ],
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All Work',
  'Gates & Doors',
  'Custom Structures',
  'Window Frames',
  'Repairs',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cantilever-compound-gate',
    title: 'Cantilever Perimeter Sliding Gate',
    category: 'Gates & Doors',
    serviceType: 'Security Doors & Gates',
    dimensions: '5.4m × 2.2m',
    materialSpec: '60×40×3.0mm RHS + 16mm vertical pickets',
    finish: 'Zinc Epoxy + Matte Charcoal Enamel',
    turnaround: '9 days',
    clientType: 'Private Residence',
    summary:
      'Full-span motorized sliding gate featuring a reinforced lower privacy apron, twin machined V-rollers, and laser-leveled ground track.',
    blueprint: 'sliding-gate',
  },
  {
    id: 'clear-span-roof-truss',
    title: 'Clear-Span Workshop Canopy Truss',
    category: 'Custom Structures',
    serviceType: 'Custom Structure Creation',
    dimensions: '6.0m × 3.4m',
    materialSpec: '80×40×3.0mm Truss Chords + 100×100mm Columns',
    finish: 'Zinc Phosphate Primer + Industrial Gray',
    turnaround: '14 days',
    clientType: 'Commercial Depot',
    summary:
      'Sloped Warren roof truss structure engineered for vehicle shelter and warehouse bay coverage with anchor-bolted baseplates.',
    blueprint: 'roof-truss',
  },
  {
    id: 'architectural-mullion-bay',
    title: 'Architectural Multi-Bay Window Mullion',
    category: 'Window Frames',
    serviceType: 'Window Frames',
    dimensions: '3.2m × 2.4m',
    materialSpec: '40×20×2.0mm Cold-Rolled Steel + 14mm Infill',
    finish: 'Powder Coat Matte Black',
    turnaround: '7 days',
    clientType: 'Office Renovation',
    summary:
      'Three-bay floor-to-ceiling steel window wall with an operable friction-stay casement vent and miter-ground corner welds.',
    blueprint: 'window-mullion',
  },
  {
    id: 'double-leaf-security-entry',
    title: 'Reinforced Double Security Entry Door',
    category: 'Gates & Doors',
    serviceType: 'Security Doors & Gates',
    dimensions: '1.4m × 2.35m',
    materialSpec: '50×50×3.0mm Frame + 2.0mm Folded Steel Skin',
    finish: 'Epoxy Primer + Forged Bronze Trim',
    turnaround: '8 days',
    clientType: 'Townhouse Entry',
    summary:
      'Heavy-gauge double-leaf security entrance fitted with three barrel hinges per leaf, internal stiffener ribs, and dual lock pockets.',
    blueprint: 'security-door',
  },
  {
    id: 'cantilever-steel-staircase',
    title: 'Floating Stringer Mezzanine Staircase',
    category: 'Custom Structures',
    serviceType: 'Metal Fabrication',
    dimensions: '2.4m × 1.6m',
    materialSpec: '10mm Laser Gussets + 80×40×3.0mm Stringers',
    finish: 'Matte Graphite Polyurethane',
    turnaround: '10 days',
    clientType: 'Showroom Interior',
    summary:
      'Shop-fabricated architectural bracket and cross-shaft assembly engineered for high-load commercial stair and railing installations.',
    blueprint: 'steel-staircase',
  },
  {
    id: 'structural-column-splice',
    title: 'On-Site Column Splice & Gate Track Rebuild',
    category: 'Repairs',
    serviceType: 'Repair & Restoration',
    dimensions: '2.0m × 2.2m',
    materialSpec: '6mm Gusset Plates + High-Tensile M16 Bolts',
    finish: 'Rust Converter + Matched Enamel Coat',
    turnaround: '3 days',
    clientType: 'Industrial Warehouse',
    summary:
      'Rapid structural column reinforcement and bolted splice-plate restoration eliminating gate sag and restoring clean alignment.',
    blueprint: 'industrial-repair',
  },
];
