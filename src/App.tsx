import {useState} from 'react';
import {MotionConfig} from 'motion/react';
import {ThemeProvider} from './context/ThemeContext.tsx';
import {AboutSection} from './components/AboutSection.tsx';
import {ConfiguratorSection} from './components/ConfiguratorSection.tsx';
import type {ConfiguratorTransferPayload} from './components/ConfiguratorSection.tsx';
import {Footer} from './components/Footer.tsx';
import {HeroSection} from './components/HeroSection.tsx';
import {InquirySection} from './components/InquirySection.tsx';
import {Navbar} from './components/Navbar.tsx';
import {ProjectsSection} from './components/ProjectsSection.tsx';
import {ServicesSection} from './components/ServicesSection.tsx';
import type {ServiceName} from './data/workshopData.ts';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceName>('Metal Fabrication');
  const [prefilledDimensions, setPrefilledDimensions] = useState('');
  const [prefilledEstimate, setPrefilledEstimate] = useState('');
  const [prefilledNote, setPrefilledNote] = useState('');
  const [transferVersion, setTransferVersion] = useState(0);

  const scrollToInquiry = () => {
    const section = document.getElementById('inquiry');
    if (section) {
      section.scrollIntoView({behavior: 'smooth'});
    }
  };

  const handleSelectService = (service: ServiceName) => {
    setSelectedService(service);
    setTransferVersion((v) => v + 1);
    scrollToInquiry();
  };

  const handleRequestSimilar = (service: ServiceName, referenceNote: string) => {
    setSelectedService(service);
    setPrefilledNote(referenceNote);
    setTransferVersion((v) => v + 1);
    scrollToInquiry();
  };

  const handleConfiguratorSend = (payload: ConfiguratorTransferPayload) => {
    setSelectedService(payload.service);
    setPrefilledDimensions(payload.dimensions);
    setPrefilledEstimate(payload.estimateSummary);
    setPrefilledNote(payload.details);
    setTransferVersion((v) => v + 1);
    scrollToInquiry();
  };

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#F4F4F1] text-[#111111] dark:bg-[#111111] dark:text-[#F4F4F1]">
          <Navbar onRequestQuote={scrollToInquiry} />
          <main>
            <HeroSection onRequestQuote={scrollToInquiry} />
            <AboutSection />
            <ServicesSection onSelectService={handleSelectService} />
            <ConfiguratorSection onSendToInquiry={handleConfiguratorSend} />
            <ProjectsSection onRequestSimilar={handleRequestSimilar} />
            <InquirySection
              preselectedService={selectedService}
              prefilledDimensions={prefilledDimensions}
              prefilledEstimate={prefilledEstimate}
              prefilledNote={prefilledNote}
              transferVersion={transferVersion}
            />
          </main>
          <Footer />
        </div>
      </MotionConfig>
    </ThemeProvider>
  );
}
