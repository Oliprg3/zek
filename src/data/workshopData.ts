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
    value: '14+',
    label: 'Years in Fabrication',
    detail: 'Continuous residential and commercial metalwork delivery',
  },
  {
    value: '380+',
    label: 'Completed Installations',
    detail: 'Gates, structural trusses, security doors, and steel frames',
  },
  {
    value: '±1.5mm',
    label: 'Cut & Weld Tolerance',
    detail: 'Square-checked jigs and full-penetration weld inspection',
  },
  {
    value: '24/7',
    label: 'Online Quote Intake',
    detail: 'Instant Telegram and Email routing for every project request',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Metal Fabrication',
    summary:
      'Custom sheet, plate, and hollow-section steel fabrication cut, formed, and MIG/TIG welded to match architectural drawings or field measurements.',
    materials: 'Mild steel, galvanized RHS, stainless steel 304, checker plate',
    finishOptions: 'Red oxide primer, zinc-rich epoxy, industrial enamel',
    typicalTurnaround: '5–10 business days',
    deliverables: [
      'Custom brackets, base plates, and anchor assemblies',
      'Precision mitered steel frames and machine guards',
      'Bending, shearing, and clean weld grinding',
    ],
    featured: true,
  },
  {
    number: '02',
    title: 'Custom Structure Creation',
    summary:
      'Load-bearing steel trusses, warehouse mezzanines, steel staircases, and exterior canopies engineered for rigidity and clean site assembly.',
    materials: 'I-beams, C-channels, heavy-wall RHS, angle iron trusses',
    finishOptions: 'Two-part anti-corrosive primer + structural topcoat',
    typicalTurnaround: '12–24 business days',
    deliverables: [
      'Clear-span roof trusses and workshop portals',
      'Mezzanine decks and commercial steel staircases',
      'Cantilevered entrance canopies and carports',
    ],
    featured: true,
  },
  {
    number: '03',
    title: 'Security Doors & Gates',
    summary:
      'Heavy-duty perimeter sliding gates, double swing compound gates, and reinforced security doors built with concealed hinges and lock housings.',
    materials: '50×50×3mm RHS frame, laser-cut or vertical bar infill, 2mm steel sheet',
    finishOptions: 'Sandblasted primer with satin charcoal or matte bronze finish',
    typicalTurnaround: '7–14 business days',
    deliverables: [
      'Motor-ready sliding gates with steel V-track',
      'Double-leaf security doors with multi-bolt locks',
      'Matched pedestrian wickets and perimeter grilles',
    ],
  },
  {
    number: '04',
    title: 'Window Frames',
    summary:
      'Square-true casement, sliding, and fixed mullion window frames built to fit masonry openings tightly with integrated security bars.',
    materials: 'Cold-rolled Z-profile, 40×20mm box tube, extruded aluminum options',
    finishOptions: 'Electrostatic powder coat or weather-sealed gloss enamel',
    typicalTurnaround: '5–9 business days',
    deliverables: [
      'Multi-bay architectural steel casement grids',
      'Integrated burglar-resistant grille patterns',
      'Precision rubber-gasket glazing channels',
    ],
  },
  {
    number: '05',
    title: 'Repair & Restoration',
    summary:
      'Rapid workshop and on-site mobile welding to restore sagging gates, cracked structural joints, damaged hinges, and worn industrial frames.',
    materials: 'Matched filler rods (E7018, ER70S-6), replacement gussets & bearings',
    finishOptions: 'Weld-zone grinding, rust treatment, and color-matched touch-up',
    typicalTurnaround: '24–72 hours',
    deliverables: [
      'On-site mobile arc & MIG structural repairs',
      'Sliding gate roller, track, and motor mount rebuilds',
      'Heavy hinge, latch, and security lock replacements',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cantilever-gate-01',
    title: 'Cantilever Perimeter Sliding Gate',
    category: 'Gates & Doors',
    serviceType: 'Security Doors & Gates',
    dimensions: '5,400 × 2,200 mm',
    materialSpec: '60×40×3mm RHS + vertical louvers',
    finish: 'Zinc primer + Matte Charcoal',
    turnaround: '12 Days',
    clientType: 'Private Residence',
    summary:
      'Full-width motorized sliding compound gate with integrated pedestrian wicket, recessed gear rack rail, and concealed roller guide carriage.',
    blueprint: 'sliding-gate',
  },
  {
    id: 'warehouse-truss-02',
    title: 'Clear-Span Commercial Roof Truss',
    category: 'Custom Structures',
    serviceType: 'Custom Structure Creation',
    dimensions: '14,000 mm Span',
    materialSpec: 'Double 65×65×6mm angle chords',
    finish: 'Epoxy Red Oxide + Slate Grey',
    turnaround: '18 Days',
    clientType: 'Logistics Warehouse',
    summary:
      'Six shop-welded Warren roof trusses bolted onto 200mm H-beam columns, delivering an unobstructed 14-meter storage bay.',
    blueprint: 'roof-truss',
  },
  {
    id: 'steel-mullion-03',
    title: 'Eight-Bay Architectural Window Grid',
    category: 'Window Frames',
    serviceType: 'Window Frames',
    dimensions: '3,200 × 2,400 mm',
    materialSpec: '40×20mm cold-rolled steel tube',
    finish: 'Satin Black Polyurethane',
    turnaround: '9 Days',
    clientType: 'Commercial Showroom',
    summary:
      'Slim-profile steel casement and fixed transom window wall engineered for maximum daylight with tight EPDM weather sealing.',
    blueprint: 'window-mullion',
  },
  {
    id: 'stringer-stair-04',
    title: 'Twin-Stringer Mezzanine Staircase',
    category: 'Custom Structures',
    serviceType: 'Custom Structure Creation',
    dimensions: '3,600 mm Rise · 16 Treads',
    materialSpec: '200×75mm C-Channel + 4mm checker plate',
    finish: 'Brushed Steel + Clear Matte Seal',
    turnaround: '14 Days',
    clientType: 'Manufacturing Annex',
    summary:
      'Heavy-duty interior industrial staircase with folded anti-slip steel treads, continuous tubular handrail, and bolted floor base plates.',
    blueprint: 'steel-staircase',
  },
  {
    id: 'security-door-05',
    title: 'Reinforced Double Entry Security Door',
    category: 'Gates & Doors',
    serviceType: 'Security Doors & Gates',
    dimensions: '2,350 × 1,400 mm',
    materialSpec: '2mm double-skin plate + internal rib',
    finish: 'Textured Deep Bronze Enamel',
    turnaround: '7 Days',
    clientType: 'Office Building',
    summary:
      'Insulated double-leaf steel entrance door fitted with four heavy grease-nipple barrel hinges per leaf and reinforced deadbolt pockets.',
    blueprint: 'security-door',
  },
  {
    id: 'bay-repair-06',
    title: 'Loading Bay Frame & Track Restoration',
    category: 'Repairs',
    serviceType: 'Repair & Restoration',
    dimensions: '4,200 mm Opening',
    materialSpec: '8mm gusset plates + E7018 weld',
    finish: 'Rust converter + Safety Slate Coat',
    turnaround: '48 Hours',
    clientType: 'Distribution Depot',
    summary:
      'Emergency on-site gouging, structural column reinforcement, and replacement of deformed overhead roller tracks with zero operational downtime.',
    blueprint: 'industrial-repair',
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All Work',
  'Gates & Doors',
  'Custom Structures',
  'Window Frames',
  'Repairs',
];
