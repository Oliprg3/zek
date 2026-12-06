import {useTheme} from '../context/ThemeContext.tsx';
import {WORKSHOP_CONTACT} from '../data/workshopData.ts';
import {BrandLogo} from './BrandLogo.tsx';

export function Footer() {
  const {theme} = useTheme();

  return (
    <footer className="border-t border-[#D8D8D2] bg-[#ECECE7] text-[#111111] transition-colors duration-200 dark:border-[#2D2D29] dark:bg-[#111111] dark:text-[#D8D8D2]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          <div className="max-w-sm">
            <BrandLogo tone={theme === 'dark' ? 'light' : 'dark'} size="md" />
            <p className="mt-4 text-sm leading-relaxed text-[#4A4A45] dark:text-[#A8A8A0]">
              Custom metal fabrication, structural steelwork, security doors, perimeter gates,
              window mullions, and on-site weld restoration.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div>
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                Navigation
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#4A4A45] dark:text-[#A8A8A0]">
                <li>
                  <a href="#about" className="hover:text-[#111111] dark:hover:text-[#F4F4F1]">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-[#111111] dark:hover:text-[#F4F4F1]">
                    Services Index
                  </a>
                </li>
                <li>
                  <a href="#configurator" className="hover:text-[#111111] dark:hover:text-[#F4F4F1]">
                    Configurator
                  </a>
                </li>
                <li>
                  <a href="#projects" className="hover:text-[#111111] dark:hover:text-[#F4F4F1]">
                    Built Archive
                  </a>
                </li>
                <li>
                  <a href="#inquiry" className="hover:text-[#111111] dark:hover:text-[#F4F4F1]">
                    Direct Dispatch
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                Contact
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#4A4A45] dark:text-[#A8A8A0]">
                <li>
                  <a
                    href={WORKSHOP_CONTACT.phoneHref}
                    className="tabular-nums hover:text-[#111111] dark:hover:text-[#F4F4F1]"
                  >
                    {WORKSHOP_CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${WORKSHOP_CONTACT.email}`}
                    className="hover:text-[#111111] dark:hover:text-[#F4F4F1]"
                  >
                    {WORKSHOP_CONTACT.email}
                  </a>
                </li>
                <li>
                  <a
                    href={WORKSHOP_CONTACT.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111111] dark:hover:text-[#F4F4F1]"
                  >
                    {WORKSHOP_CONTACT.telegramHandle}
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C85A17]">
                Workshop Hours
              </div>
              <p className="mt-3 font-[family-name:var(--font-mono)] text-xs text-[#111111] tabular-nums dark:text-[#F4F4F1]">
                {WORKSHOP_CONTACT.hours}
              </p>
              <p className="mt-1 text-xs text-[#585852] dark:text-[#8C8C84]">
                24/7 online quote submission
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-[#D8D8D2] pt-6 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[#585852] dark:border-[#2D2D29] dark:text-[#787872] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {WORKSHOP_CONTACT.name}</p>
          <p>Precision Fabrication &amp; Automated Client Dispatch</p>
        </div>
      </div>
    </footer>
  );
}
