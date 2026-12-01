import { useState } from 'react';
import { IntroSequence } from '../components/IntroSequence';
import { FlythroughLanding } from '../components/FlythroughLanding';

interface HomePageProps {
  introCompleted: boolean;
  onIntroComplete: () => void;
}

export function HomePage({ introCompleted, onIntroComplete }: HomePageProps) {
  const [showDashboardBehindShatter, setShowDashboardBehindShatter] = useState(introCompleted);

  const shouldShowDashboard = introCompleted || showDashboardBehindShatter;

  return (
    <>
      {shouldShowDashboard && <FlythroughLanding />}

      {!introCompleted && (
        <IntroSequence
          onStartShatter={() => setShowDashboardBehindShatter(true)}
          onEnterDashboard={() => {
            setShowDashboardBehindShatter(true);
            window.scrollTo(0, 0);
            onIntroComplete();
          }}
        />
      )}
    </>
  );
}
