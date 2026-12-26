import { Suspense, lazy } from 'react';
import { AnimatePresence } from 'framer-motion';

const SunHomePage = lazy(() => import('../../pages/SunHomePage'));
const EarthAboutPage = lazy(() => import('../../pages/EarthAboutPage'));
const MarsProjectsPage = lazy(() => import('../../pages/MarsProjectsPage'));
const ProjectDetailPage = lazy(() => import('../../pages/ProjectDetailPage'));
const JupiterSkillsPage = lazy(() => import('../../pages/JupiterSkillsPage'));
const SaturnJourneyPage = lazy(() => import('../../pages/SaturnJourneyPage'));
const NeptuneCertificationsPage = lazy(() => import('../../pages/NeptuneCertificationsPage'));
const MercuryAchievementsPage = lazy(() => import('../../pages/MercuryAchievementsPage'));
const SpaceStationContactPage = lazy(() => import('../../pages/SpaceStationContactPage'));
const WorldOverviewPage = lazy(() => import('../../pages/WorldOverviewPage'));

export default function FullScreenRouter({
  activePlanet,
  activeProject,
  visible,
  onBackToSolarSystem,
  onSelectSection,
  onOpenProject,
  onBackToProjects,
  onOpenCredits,
}) {
  const sharedProps = {
    onBackToSolarSystem,
    onSelectSection,
    onOpenCredits,
  };

  let pageNode = null;
  if (visible && activePlanet) {
    if (activePlanet.id === 'mars' && activeProject) {
      pageNode = (
        <ProjectDetailPage
          key={`project-${activeProject.id}`}
          project={activeProject}
          onBackToProjects={onBackToProjects}
          {...sharedProps}
        />
      );
    } else {
      switch (activePlanet.id) {
        case 'sun':
          pageNode = <SunHomePage key="sun" {...sharedProps} />;
          break;
        case 'earth':
          pageNode = <EarthAboutPage key="earth" {...sharedProps} />;
          break;
        case 'mars':
          pageNode = (
            <MarsProjectsPage
              key="mars"
              onOpenProject={onOpenProject}
              {...sharedProps}
            />
          );
          break;
        case 'jupiter':
          pageNode = <JupiterSkillsPage key="jupiter" {...sharedProps} />;
          break;
        case 'saturn':
          pageNode = <SaturnJourneyPage key="saturn" {...sharedProps} />;
          break;
        case 'neptune':
          pageNode = <NeptuneCertificationsPage key="neptune" {...sharedProps} />;
          break;
        case 'mercury':
          pageNode = <MercuryAchievementsPage key="mercury" {...sharedProps} />;
          break;
        case 'space-station':
          pageNode = <SpaceStationContactPage key="space-station" {...sharedProps} />;
          break;
        default:
          pageNode = (
            <WorldOverviewPage
              key={`world-${activePlanet.id}`}
              planet={activePlanet}
              {...sharedProps}
            />
          );
      }
    }
  }

  return (
    <Suspense fallback={null}>
      <AnimatePresence mode="wait">{pageNode}</AnimatePresence>
    </Suspense>
  );
}
