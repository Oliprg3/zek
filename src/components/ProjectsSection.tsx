import {useEffect, useState} from 'react';
import type {FormEvent} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  Layers,
  Mail,
  Maximize2,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import {PROJECT_CATEGORIES, PROJECTS, WORKSHOP_CONTACT} from '../data/workshopData.ts';
import type {BlueprintVariant, ProjectCategory, ProjectItem, ServiceName} from '../data/workshopData.ts';
import {ARCH_EASE, MaskedLineReveal, SectionIndex} from './ArchitecturalMotion.tsx';
import type {ViewerCategory} from './Metalwork3DViewer.tsx';
import {Metalwork3DViewer} from './Metalwork3DViewer.tsx';
import {MetalworkBlueprint} from './MetalworkBlueprint.tsx';

interface ProjectsSectionProps {
  onRequestSimilar: (service: ServiceName, referenceNote: string) => void;
}

function mapBlueprintTo3D(variant: BlueprintVariant): {
  category: ViewerCategory;
  width: number;
  height: number;
} {
  switch (variant) {
    case 'sliding-gate':
      return {category: 'Sliding Gate', width: 5.4, height: 2.2};
    case 'security-door':
      return {category: 'Security Door', width: 1.4, height: 2.35};
    case 'window-mullion':
      return {category: 'Window Grille', width: 3.2, height: 2.4};
    case 'roof-truss':
      return {category: 'Shade Structure', width: 6.0, height: 3.4};
    case 'steel-staircase':
      return {category: 'Metal Fabrication', width: 2.4, height: 1.6};
    case 'industrial-repair':
    default:
      return {category: 'Repair & Restoration', width: 2.0, height: 2.2};
  }
}

export function ProjectsSection({onRequestSimilar}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All Work');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [modalView, setModalView] = useState<'2d' | '3d'>('3d');
  const [modalTab, setModalTab] = useState<'specs' | 'dm'>('specs');

  // In-modal Direct Message state
  const [dmName, setDmName] = useState('');
  const [dmPhone, setDmPhone] = useState('');
  const [dmMessage, setDmMessage] = useState('');
  const [dmSending, setDmSending] = useState(false);
  const [dmSentFlash, setDmSentFlash] = useState(false);
  const [dmError, setDmError] = useState<string | null>(null);
  const [dmSuccessRef, setDmSuccessRef] = useState<string | null>(null);
  const [dmDispatchText, setDmDispatchText] = useState('');

  const visibleProjects =
    activeCategory === 'All Work'
      ? PROJECTS
      : PROJECTS.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) {
      return;
    }
    setModalView('3d');
    setModalTab('specs');
    setDmError(null);
    setDmSuccessRef(null);
    setDmSentFlash(false);
    setDmDispatchText('');
    setDmMessage(
      `Inquiry regarding "${selectedProject.title}" (${selectedProject.dimensions}, ${selectedProject.materialSpec}). Please share pricing and fabrication availability.`,
    );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const handleDirectMessageSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedProject) {
      return;
    }
    setDmError(null);

    if (dmName.trim().length < 2) {
      setDmError('Enter your name or company (at least 2 characters).');
      return;
    }
    const digits = dmPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      setDmError('Enter a valid phone or Telegram number (at least 7 digits).');
      return;
    }
    if (dmMessage.trim().length < 3) {
      setDmError('Enter a brief message (at least 3 characters).');
      return;
    }

    setDmSending(true);
    let refId = '';
    let dispatchText = '';

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: dmName.trim(),
          phone: dmPhone.trim(),
          email: '',
          service: selectedProject.serviceType,
          location: '',
          dimensions: `${selectedProject.dimensions} (Ref: ${selectedProject.title})`,
          estimateSummary: `${selectedProject.title} | ${selectedProject.materialSpec} | ${selectedProject.finish}`,
          timeline: 'Direct Project Inquiry',
          preferredReply: 'Telegram',
          details: dmMessage.trim(),
        }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (response.status === 400 || response.status === 429) {
          setDmError(
            typeof data?.error === 'string'
              ? data.error
              : 'Unable to send message right now. Please try again.',
          );
          setDmSending(false);
          return;
        }
        if (response.ok && data?.referenceId) {
          refId = String(data.referenceId);
          dispatchText = String(data.formattedDispatch || '');
        }
      }
    } catch {
      // Static or offline fallback handled below
    }

    if (!refId) {
      const stamp = Date.now().toString(36).toUpperCase().slice(-5);
      const rand = Math.floor(100 + Math.random() * 900);
      refId = `ZMW-${stamp}-${rand}`;
      dispatchText = [
        `PROJECT DIRECT MESSAGE (${refId})`,
        `Project: ${selectedProject.title} (${selectedProject.dimensions})`,
        `Client: ${dmName.trim()}`,
        `Phone: ${dmPhone.trim()}`,
        `Message: ${dmMessage.trim()}`,
      ].join('\n');
    }

    setDmDispatchText(dispatchText);
    setDmSentFlash(true);
    setDmSending(false);

    window.setTimeout(() => {
      setDmSuccessRef(refId);
      setDmSentFlash(false);
    }, 450);
  };

  const modal3DSpec = selectedProject ? mapBlueprintTo3D(selectedProject.blueprint) : null;

  return (
    <section
      id="projects"
      className="border-b border-[#D8D8D2] bg-[#F4F4F1] py-16 dark:border-[#2D2D29] dark:bg-[#111111] lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <SectionIndex index="04" label="BUILT ARCHIVE" />
            <h2 className="mt-4 text-balance font-[family-name:var(--font-display)] text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[#111111] dark:text-[#F4F4F1] sm:text-4xl">
              <MaskedLineReveal
                inView
                lines={['Completed structural', '& architectural builds.']}
              />
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
              Open any completed project to rotate its 3D assembly, review engineering tolerances,
              or send a direct message to our workshop team inside the inspection window.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-1 dark:border-[#2D2D29] dark:bg-[#1A1A18]"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative min-h-[36px] rounded-[1px] px-3 py-1.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.11em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A17] ${
                    isActive
                      ? 'text-[#F4F4F1] dark:text-[#111111]'
                      : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-filter-tab"
                      transition={{duration: 0.2, ease: ARCH_EASE}}
                      className="absolute inset-0 rounded-[1px] bg-[#111111] dark:bg-[#F4F4F1]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline Architectural Grid */}
        <div className="mt-10 grid grid-cols-1 border-t border-l border-[#D8D8D2] dark:border-[#2D2D29] md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.24, delay: idx * 0.03, ease: ARCH_EASE}}
              className="group flex flex-col border-r border-b border-[#D8D8D2] bg-[#F4F4F1] transition-colors duration-150 hover:bg-[#ECECE7] dark:border-[#2D2D29] dark:bg-[#111111] dark:hover:bg-[#1A1A18]"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                aria-label={`Inspect ${project.title} in 3D and direct message`}
                className="relative aspect-[3/2] w-full overflow-hidden border-b border-[#D8D8D2] bg-[#141412] text-left cursor-pointer dark:border-[#2D2D29]"
              >
                <MetalworkBlueprint
                  variant={project.blueprint}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                    <span className="font-semibold text-[#C85A17]">{project.category}</span>
                    <span aria-hidden="true">/</span>
                    <span className="tabular-nums">{project.dimensions}</span>
                    <span aria-hidden="true">/</span>
                    <span className="tabular-nums">{project.turnaround}</span>
                  </div>

                  <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D8D8D2] pt-4 dark:border-[#2D2D29]">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#66665E] dark:text-[#8C8C84]">
                    {project.clientType}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#C85A17] dark:text-[#F4F4F1] dark:hover:text-[#C85A17] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A17]"
                  >
                    Open 3D &amp; DM
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Scrollable, Responsive Project Modal with In-Modal Direct Messaging */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.16}}
            className="fixed inset-0 z-50 overflow-y-auto bg-[#111111]/80 p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={() => setSelectedProject(null)}
          >
            <div className="flex min-h-full items-center justify-center">
              <motion.div
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: 8}}
                transition={{duration: 0.22, ease: ARCH_EASE}}
                className="flex w-full max-w-3xl max-h-[92vh] flex-col overflow-hidden rounded-[2px] border border-[#D8D8D2] bg-[#F4F4F1] dark:border-[#2D2D29] dark:bg-[#141412]"
                onClick={(event) => event.stopPropagation()}
              >
                {/* Modal Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8D8D2] px-5 py-4 dark:border-[#2D2D29] sm:px-6">
                  <div className="min-w-0">
                    <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                      {selectedProject.category} · {selectedProject.clientType}
                    </div>
                    <h3
                      id="project-modal-title"
                      className="mt-1 truncate font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[#111111] dark:text-[#F4F4F1]"
                    >
                      {selectedProject.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] p-0.5 dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                      <button
                        type="button"
                        onClick={() => setModalView('3d')}
                        className={`inline-flex items-center gap-1 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] cursor-pointer ${
                          modalView === '3d'
                            ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'text-[#585852] dark:text-[#A8A8A0]'
                        }`}
                      >
                        <Box className="h-3 w-3" />
                        3D
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalView('2d')}
                        className={`inline-flex items-center gap-1 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] cursor-pointer ${
                          modalView === '2d'
                            ? 'bg-[#111111] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111]'
                            : 'text-[#585852] dark:text-[#A8A8A0]'
                        }`}
                      >
                        <Layers className="h-3 w-3" />
                        2D CAD
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      aria-label="Close project specifications"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#D8D8D2] text-[#111111] hover:bg-[#ECECE7] dark:border-[#2D2D29] dark:text-[#F4F4F1] dark:hover:bg-[#1B1B19] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto">
                  <div className="h-[250px] sm:h-[300px] w-full border-b border-[#D8D8D2] bg-[#161614] dark:border-[#2D2D29]">
                    {modalView === '3d' && modal3DSpec ? (
                      <Metalwork3DViewer
                        category={modal3DSpec.category}
                        material="Hollow Steel Tube"
                        thickness="3.0 mm"
                        finish="Powder Coat Matte"
                        width={modal3DSpec.width}
                        height={modal3DSpec.height}
                        surfaceTone="charcoal"
                        className="h-full w-full rounded-none border-0"
                      />
                    ) : (
                      <MetalworkBlueprint variant={selectedProject.blueprint} className="h-full w-full" />
                    )}
                  </div>

                  {/* Specs vs In-Modal Direct Message Tabs */}
                  <div className="flex border-b border-[#D8D8D2] bg-[#ECECE7] dark:border-[#2D2D29] dark:bg-[#1B1B19]">
                    <button
                      type="button"
                      onClick={() => setModalTab('specs')}
                      className={`flex-1 py-3 px-4 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        modalTab === 'specs'
                          ? 'border-b-2 border-[#C85A17] bg-[#F4F4F1] text-[#111111] dark:bg-[#141412] dark:text-[#F4F4F1]'
                          : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                      }`}
                    >
                      Engineering Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('dm')}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 font-[family-name:var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        modalTab === 'dm'
                          ? 'border-b-2 border-[#C85A17] bg-[#F4F4F1] text-[#111111] dark:bg-[#141412] dark:text-[#F4F4F1]'
                          : 'text-[#585852] hover:text-[#111111] dark:text-[#A8A8A0] dark:hover:text-[#F4F4F1]'
                      }`}
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-[#C85A17]" />
                      Direct Message Workshop
                    </button>
                  </div>

                  {modalTab === 'specs' ? (
                    <div className="p-5 sm:p-6">
                      <p className="text-sm leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
                        {selectedProject.summary}
                      </p>

                      <dl className="mt-5 grid grid-cols-1 border border-[#D8D8D2] divide-y divide-[#D8D8D2] text-xs dark:border-[#2D2D29] dark:divide-[#2D2D29] sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
                        <div className="border-b border-[#D8D8D2] p-3.5 dark:border-[#2D2D29]">
                          <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                            Dimensions
                          </dt>
                          <dd className="mt-1 font-[family-name:var(--font-mono)] font-semibold uppercase tracking-[0.08em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                            {selectedProject.dimensions}
                          </dd>
                        </div>
                        <div className="border-b border-[#D8D8D2] p-3.5 dark:border-[#2D2D29]">
                          <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                            Material Specification
                          </dt>
                          <dd className="mt-1 font-medium text-[#111111] dark:text-[#F4F4F1]">
                            {selectedProject.materialSpec}
                          </dd>
                        </div>
                        <div className="p-3.5">
                          <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                            Protective Finish
                          </dt>
                          <dd className="mt-1 font-medium text-[#111111] dark:text-[#F4F4F1]">
                            {selectedProject.finish}
                          </dd>
                        </div>
                        <div className="p-3.5">
                          <dt className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:text-[#8C8C84]">
                            Fabrication Lead
                          </dt>
                          <dd className="mt-1 font-[family-name:var(--font-mono)] font-semibold uppercase tracking-[0.08em] text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                            {selectedProject.turnaround}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setModalTab('dm')}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border border-[#D8D8D2] bg-[#ECECE7] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:bg-[#1B1B19] dark:text-[#F4F4F1] dark:hover:border-[#F4F4F1] cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-[#C85A17]" />
                          DM About This Project
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const chosen = selectedProject;
                            setSelectedProject(null);
                            onRequestSimilar(
                              chosen.serviceType,
                              `Similar build to "${chosen.title}" (${chosen.dimensions}, ${chosen.materialSpec}).`,
                            );
                          }}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] bg-[#111111] px-5 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111] dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Open in Full Quote Form
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 sm:p-6">
                      {dmSuccessRef ? (
                        <div className="space-y-4">
                          <div className="flex items-start gap-3 border-b border-[#D8D8D2] pb-4 dark:border-[#2D2D29]">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C85A17]" />
                            <div>
                              <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#C85A17]">
                                SENT · REF {dmSuccessRef}
                              </div>
                              <h4 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#111111] dark:text-[#F4F4F1]">
                                Direct message sent to workshop
                              </h4>
                              <p className="mt-1 text-xs text-[#4A4A45] dark:text-[#A8A8A0]">
                                Your inquiry for {selectedProject.title} is saved. Launch Telegram or
                                Email below with the full specs pre-filled.
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`${WORKSHOP_CONTACT.telegramUrl}?text=${encodeURIComponent(dmDispatchText || dmMessage)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#D8D8D2] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:text-[#F4F4F1]"
                              >
                                <Send className="h-3.5 w-3.5 text-[#C85A17]" />
                                Send on Telegram
                              </a>
                              <a
                                href={`mailto:${WORKSHOP_CONTACT.email}?subject=${encodeURIComponent(`[${dmSuccessRef}] ${selectedProject.title}`)}&body=${encodeURIComponent(dmDispatchText || dmMessage)}`}
                                className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#D8D8D2] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:border-[#111111] dark:border-[#2D2D29] dark:text-[#F4F4F1]"
                              >
                                <Mail className="h-3.5 w-3.5 text-[#C85A17]" />
                                Send via Email
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDmSuccessRef(null)}
                              className="min-h-[40px] rounded-[2px] bg-[#111111] px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#111111] cursor-pointer"
                            >
                              Send Another DM
                            </button>
                          </div>
                        </div>
                      ) : (
                        <form onSubmit={handleDirectMessageSubmit} className="space-y-4">
                          {dmError && (
                            <div
                              role="alert"
                              className="flex items-start gap-2 rounded-[2px] border border-red-300 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
                            >
                              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400" />
                              <span>{dmError}</span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="dm-name"
                                className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                              >
                                Your Name
                              </label>
                              <input
                                id="dm-name"
                                type="text"
                                required
                                value={dmName}
                                onChange={(e) => setDmName(e.target.value)}
                                placeholder="e.g. Dawit Tesfaye"
                                className="mt-1.5 block w-full rounded-[2px] border border-[#D8D8D2] bg-white px-3 py-2 text-sm text-[#111111] placeholder:text-[#787872] focus:border-[#C85A17] focus:outline-none dark:border-[#2D2D29] dark:bg-[#1B1B19] dark:text-[#F4F4F1]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="dm-phone"
                                className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                              >
                                Phone or Telegram Number
                              </label>
                              <input
                                id="dm-phone"
                                type="tel"
                                required
                                value={dmPhone}
                                onChange={(e) => setDmPhone(e.target.value)}
                                placeholder="+251 911 000 000"
                                className="mt-1.5 block w-full rounded-[2px] border border-[#D8D8D2] bg-white px-3 py-2 text-sm text-[#111111] tabular-nums placeholder:text-[#787872] focus:border-[#C85A17] focus:outline-none dark:border-[#2D2D29] dark:bg-[#1B1B19] dark:text-[#F4F4F1]"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="dm-message"
                              className="block font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A4A45] dark:text-[#A8A8A0]"
                            >
                              Direct Message to Workshop
                            </label>
                            <textarea
                              id="dm-message"
                              rows={3}
                              required
                              value={dmMessage}
                              onChange={(e) => setDmMessage(e.target.value)}
                              className="mt-1.5 block w-full rounded-[2px] border border-[#D8D8D2] bg-white px-3 py-2 text-sm text-[#111111] placeholder:text-[#787872] focus:border-[#C85A17] focus:outline-none dark:border-[#2D2D29] dark:bg-[#1B1B19] dark:text-[#F4F4F1]"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <a
                              href={WORKSHOP_CONTACT.telegramUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.1em] text-[#585852] underline decoration-[#D8D8D2] underline-offset-4 hover:text-[#C85A17] dark:text-[#A8A8A0] dark:decoration-[#2D2D29]"
                            >
                              Chat directly on {WORKSHOP_CONTACT.telegramHandle}
                            </a>

                            <button
                              type="submit"
                              disabled={dmSending || dmSentFlash}
                              className={`inline-flex min-h-[42px] items-center gap-2 rounded-[2px] px-5 py-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] disabled:opacity-60 cursor-pointer ${
                                dmSentFlash
                                  ? 'bg-[#C85A17] text-white'
                                  : 'bg-[#111111] text-[#F4F4F1] hover:bg-[#262623] dark:bg-[#F4F4F1] dark:text-[#111111]'
                              }`}
                            >
                              {dmSentFlash ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Sent
                                </>
                              ) : (
                                <>
                                  <Send className="h-3.5 w-3.5 text-[#C85A17]" />
                                  {dmSending ? 'Sending...' : 'Send Direct Message'}
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
