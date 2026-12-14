import { PROJECTS, syncLivePortfolioData } from './data/portfolioData.js?v=43';
import { RoomExperience, STATIONS } from './scene/RoomExperience.js?v=42';
import { StudioUIController } from './ui/uiController.js?v=43';

function boot() {
  const canvasRoot = document.getElementById('canvas-root');
  const pinsLayer = document.getElementById('pins-layer');

  let ui;
  const experience = new RoomExperience(canvasRoot, pinsLayer, {
    onStartStation: (stationKey) => {
      if (!ui) return;
      const cfg = STATIONS[stationKey];
      ui.hideForTransit(stationKey, cfg ? cfg.travelToast : null);
    },
    onArriveStation: (stationKey) => {
      if (!ui) return;
      ui.openStation(stationKey);
      const cfg = STATIONS[stationKey];
      if (cfg && cfg.toast && !experience.isGuideTourActive()) {
        ui.showToast(cfg.toast);
      }
    },
    onDogClick: () => {
      if (ui) ui.handleDogClick();
    },
    onTourArrive: (stepIdx) => {
      if (ui) ui.onTourDogArrived(stepIdx);
    },
    onIntroComplete: () => {
      if (!ui) return;
      setTimeout(() => {
        ui.showTourPrompt();
      }, 450);
    },
  });

  ui = new StudioUIController({
    experience,
    initialProjects: PROJECTS,
  });

  const skipBtn = document.getElementById('btn-skip-intro');
  if (skipBtn) {
    skipBtn.addEventListener('click', () => experience.skipIntro());
  }

  syncLivePortfolioData().then((liveData) => {
    ui.setLiveData(liveData);
  });
}

boot();
