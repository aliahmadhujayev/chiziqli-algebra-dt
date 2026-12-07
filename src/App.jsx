import { useEffect, useState } from 'react';
import {
  Map,
  Calculator,
  PenTool,
  Trophy,
  FlaskConical,
  BarChart3,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import SplashScreen from './components/SplashScreen';
import QuickSearchModal from './components/QuickSearchModal';
import SectionPlaceholderPage from './components/SectionPlaceholderPage';
import FloatingAiTutor from './components/FloatingAiTutor';
import CalculatorHubPage from './pages/CalculatorHubPage';
import KnowledgeMapPage from './pages/KnowledgeMapPage';
import WhiteboardPage from './pages/WhiteboardPage';
import CompetitionPage from './pages/CompetitionPage';
import ResearchLabPage from './pages/ResearchLabPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { getTopicById } from './data/topics';
import { TOPIC_COMPONENTS } from './topics';
import { useLanguage } from './context/LanguageContext';
import { setUserRole, useProgress } from './utils/progressStore';

const SPLASH_SESSION_KEY = 'chiziqli-algebra-splash-seen';

const EXTRA_VIEWS = {
  'knowledge-map': {
    hash: 'bilim-xaritasi',
    labelKey: 'nav.knowledgeMap',
    descKey: 'pages.knowledgeMapDesc',
    icon: Map,
  },
  calculator: {
    hash: 'kalkulyator',
    labelKey: 'nav.calculator',
    descKey: 'pages.calculatorDesc',
    icon: Calculator,
  },
  board: {
    hash: 'doska',
    labelKey: 'nav.board',
    descKey: 'pages.boardDesc',
    icon: PenTool,
  },
  arena: {
    hash: 'musobaqa',
    labelKey: 'nav.arena',
    descKey: 'pages.arenaDesc',
    icon: Trophy,
  },
  lab: {
    hash: 'ilmiy-lab',
    labelKey: 'nav.lab',
    descKey: 'pages.labDesc',
    icon: FlaskConical,
  },
  analytics: {
    hash: 'analitika',
    labelKey: 'nav.analytics',
    descKey: 'pages.analyticsDesc',
    icon: BarChart3,
  },
};

function getInitialViewFromHash() {
  const rawHash = window.location.hash.replace(/^#/, '');
  const hash = rawHash.split('?')[0];
  if (hash.startsWith('mavzu-')) {
    const id = Number(hash.replace('mavzu-', ''));
    if (getTopicById(id)) {
      return id;
    }
  }
  for (const [viewId, meta] of Object.entries(EXTRA_VIEWS)) {
    if (hash === meta.hash) {
      return viewId;
    }
  }
  return 'home';
}

function getInitialDarkMode() {
  const saved = localStorage.getItem('chiziqli-algebra-theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function getInitialShowSplash() {
  try {
    return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState(getInitialViewFromHash);
  const [projectorMode, setProjectorMode] = useState(false);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [showSplash, setShowSplash] = useState(getInitialShowSplash);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [pwaNotice, setPwaNotice] = useState('');

  const { t } = useLanguage();
  const progress = useProgress();

  const handleSplashFinish = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  };

  // Tungi / yorug' rejimni DOM va localStorage ga sinxronlash
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('chiziqli-algebra-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('chiziqli-algebra-theme', 'light');
    }
  }, [darkMode]);

  // URL hash o'zgarishini kuzatish
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(getInitialViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Online / Offline va PWA beforeinstallprompt hodisalarini kuzatish
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Ctrl+K / Cmd+K va Escape tugmalari
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (event.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
        } else if (projectorMode) {
          setProjectorMode(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [projectorMode, searchOpen]);

  const handleSelectHome = () => {
    setActiveView('home');
    window.location.hash = 'bosh-sahifa';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateView = (viewId) => {
    const meta = EXTRA_VIEWS[viewId];
    if (!meta) {
      handleSelectHome();
      return;
    }
    setActiveView(viewId);
    window.location.hash = meta.hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId) => {
    setActiveView(topicId);
    window.location.hash = `mavzu-${topicId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInstallPwa = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch {
        // ignore
      }
      setDeferredInstallPrompt(null);
      return;
    }
    setPwaNotice(t('header.installHint'));
    setTimeout(() => setPwaNotice(''), 5500);
  };

  const isHome = activeView === 'home';
  const extraMeta = typeof activeView === 'string' ? EXTRA_VIEWS[activeView] : null;
  const activeTopic = typeof activeView === 'number' ? getTopicById(activeView) : null;
  const ActiveTopicComponent = activeTopic ? TOPIC_COMPONENTS[activeTopic.id] : null;
  const isTopicView = Boolean(activeTopic);

  const currentTitle = isHome
    ? t('app.homeTitle', 'Bosh sahifa — Umumiy ko‘rinish')
    : extraMeta
      ? t(extraMeta.labelKey)
      : activeTopic
        ? `${activeTopic.id}. ${activeTopic.title}`
        : t('app.homeTitle');

  const navSearchItems = [
    { id: 'home', label: t('nav.home') },
    ...Object.entries(EXTRA_VIEWS).map(([id, meta]) => ({
      id,
      label: t(meta.labelKey),
    })),
  ];

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      <QuickSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectTopic={handleSelectTopic}
        onNavigateView={handleNavigateView}
        navItems={navSearchItems}
      />

      <div
        className={`flex min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 ${
          projectorMode ? 'projector-active' : ''
        }`}
      >
        {/* Chap menyu */}
        <Sidebar
          activeView={activeView}
          onSelectHome={handleSelectHome}
          onSelectTopic={handleSelectTopic}
          onNavigateView={handleNavigateView}
          projectorMode={projectorMode}
        />

        {/* O'ng taraf: Yuqori panel + Asosiy dars maydoni */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            currentTitle={currentTitle}
            isHome={isHome}
            isTopicView={isTopicView}
            onSelectHome={handleSelectHome}
            onOpenSearch={() => setSearchOpen(true)}
            projectorMode={projectorMode}
            onToggleProjector={() => setProjectorMode((prev) => !prev)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            isOnline={isOnline}
            canInstallPwa={Boolean(deferredInstallPrompt)}
            onInstallPwa={handleInstallPwa}
            role={progress.role}
            onToggleRole={() =>
              setUserRole(progress.role === 'teacher' ? 'student' : 'teacher')
            }
          />

          {pwaNotice && (
            <div className="border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-center text-xs font-semibold text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-100">
              {pwaNotice}
            </div>
          )}

          <main className="min-w-0 flex-1 overflow-x-hidden px-6 py-6 lg:px-8 xl:px-10 lg:py-8">
            <div className={`lesson-surface mx-auto w-full ${projectorMode ? 'max-w-[1840px]' : 'max-w-[1600px]'}`}>
              {isHome ? (
                <Dashboard
                  onSelectTopic={handleSelectTopic}
                  projectorMode={projectorMode}
                />
              ) : activeView === 'knowledge-map' ? (
                <KnowledgeMapPage onSelectTopic={handleSelectTopic} />
              ) : activeView === 'calculator' ? (
                <CalculatorHubPage />
              ) : activeView === 'board' ? (
                <WhiteboardPage projectorMode={projectorMode} />
              ) : activeView === 'arena' ? (
                <CompetitionPage />
              ) : activeView === 'lab' ? (
                <ResearchLabPage projectorMode={projectorMode} />
              ) : activeView === 'analytics' ? (
                <AnalyticsPage onSelectTopic={handleSelectTopic} />
              ) : extraMeta ? (
                <SectionPlaceholderPage
                  viewId={activeView}
                  title={t(extraMeta.labelKey)}
                  descriptionKey={extraMeta.descKey}
                  icon={extraMeta.icon}
                  onSelectHome={handleSelectHome}
                  onSelectTopic={handleSelectTopic}
                />
              ) : ActiveTopicComponent ? (
                <ActiveTopicComponent
                  key={activeTopic.id}
                  onSelectTopic={handleSelectTopic}
                />
              ) : (
                <Dashboard
                  onSelectTopic={handleSelectTopic}
                  projectorMode={projectorMode}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {!showSplash && (
        <FloatingAiTutor
          currentTopic={activeTopic}
          projectorMode={projectorMode}
          onOpenOfflineCalculator={() => handleNavigateView('calculator')}
        />
      )}
    </>
  );
}
