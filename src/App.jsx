import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Map,
  Calculator,
  ClipboardList,
  Newspaper,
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
import ErrorBoundary from './components/ErrorBoundary';
import AuthModal from './components/AuthModal';
import { getTopicById, getTopicNumber } from './data/topics';
import { TOPIC_COMPONENTS } from './topics';
import { useLanguage } from './context/LanguageContext';
import { safeGetItem, safeSetItem } from './utils/safeStorage';
import { recordDailyVisit } from './utils/progressStore';

const FloatingAiTutor = lazy(() => import('./components/FloatingAiTutor'));
const CalculatorHubPage = lazy(() => import('./pages/CalculatorHubPage'));
const KnowledgeMapPage = lazy(() => import('./pages/KnowledgeMapPage'));
const WhiteboardPage = lazy(() => import('./pages/WhiteboardPage'));
const CompetitionPage = lazy(() => import('./pages/CompetitionPage'));
const ResearchLabPage = lazy(() => import('./pages/ResearchLabPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const MustaqilIshPage = lazy(() => import('./pages/MustaqilIshPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));

function PageLoader() {
  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white/80 p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
      <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
        Bo&apos;lim yuklanmoqda...
      </p>
    </div>
  );
}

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
  'independent-work': {
    hash: 'mustaqil-ish',
    labelKey: 'nav.independentWork',
    descKey: 'pages.independentWorkDesc',
    icon: ClipboardList,
  },
  news: {
    hash: 'yangiliklar',
    labelKey: 'nav.news',
    descKey: 'pages.newsDesc',
    icon: Newspaper,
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

function getStudentIdFromHash() {
  const rawHash = window.location.hash.replace(/^#/, '');
  const [, queryPart = ''] = rawHash.split('?');
  if (!queryPart) return 'local';
  const params = new URLSearchParams(queryPart);
  return params.get('student') || 'local';
}

function getInitialDarkMode() {
  const saved = safeGetItem('chiziqli-algebra-theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [activeView, setActiveView] = useState(getInitialViewFromHash);
  const [inspectStudentId, setInspectStudentId] = useState(getStudentIdFromHash);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [projectorMode, setProjectorMode] = useState(false);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [showSplash, setShowSplash] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const deferredPromptRef = useRef(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true
    );
  });
  const [pwaNotice, setPwaNotice] = useState('');

  const { t } = useLanguage();

  useEffect(() => {
    recordDailyVisit();
    const queuePendingAi = (event) => {
      if (event?.detail?.prompt) {
        window.__pendingAiPrompt = event.detail.prompt;
      }
      window.__pendingAiOpen = true;
    };
    window.addEventListener('open-ai-ustoz', queuePendingAi);
    return () => window.removeEventListener('open-ai-ustoz', queuePendingAi);
  }, []);

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  // Tungi / yorug' rejimni DOM va localStorage ga sinxronlash
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      safeSetItem('chiziqli-algebra-theme', 'dark');
    } else {
      root.classList.remove('dark');
      safeSetItem('chiziqli-algebra-theme', 'light');
    }
  }, [darkMode]);

  // URL hash o'zgarishini kuzatish
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(getInitialViewFromHash());
      setInspectStudentId(getStudentIdFromHash());
      setMobileSidebarOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Online / Offline va PWA beforeinstallprompt hodisalarini kuzatish
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    const standaloneMq = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayModeChange = (e) => {
      if (e.matches) {
        setIsStandalone(true);
        deferredPromptRef.current = null;
        setCanInstallPwa(false);
      }
    };

    const onBeforeInstall = (e) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setCanInstallPwa(true);
    };

    const onAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstallPwa(false);
      setIsStandalone(true);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    standaloneMq?.addEventListener?.('change', onDisplayModeChange);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      standaloneMq?.removeEventListener?.('change', onDisplayModeChange);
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
    if (viewId === 'independent-work') {
      setInspectStudentId('local');
    }
    setActiveView(viewId);
    window.location.hash = meta.hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStudentIndependentWork = (studentId) => {
    const targetId = studentId || 'local';
    setInspectStudentId(targetId);
    setActiveView('independent-work');
    window.location.hash =
      targetId && targetId !== 'local'
        ? `mustaqil-ish?student=${encodeURIComponent(targetId)}`
        : 'mustaqil-ish';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId) => {
    setActiveView(topicId);
    window.location.hash = `mavzu-${topicId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInstallPwa = async () => {
    const promptEvent = deferredPromptRef.current;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          setIsStandalone(true);
        }
      } catch {
        // ignore
      } finally {
        deferredPromptRef.current = null;
        setCanInstallPwa(false);
      }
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
        ? `${getTopicNumber(activeTopic)}. ${activeTopic.title}`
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
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* O'ng taraf: Yuqori panel + Asosiy dars maydoni */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            currentTitle={currentTitle}
            isHome={isHome}
            isTopicView={isTopicView}
            onSelectHome={handleSelectHome}
            onOpenMobileMenu={() => setMobileSidebarOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
            projectorMode={projectorMode}
            onToggleProjector={() => setProjectorMode((prev) => !prev)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            isOnline={isOnline}
            canInstallPwa={canInstallPwa}
            isInstalled={isStandalone}
            onInstallPwa={handleInstallPwa}
          />

          <AuthModal />

          {pwaNotice && (
            <div className="border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-center text-xs font-semibold text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-100">
              {pwaNotice}
            </div>
          )}

          <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6 lg:px-8 xl:px-10 lg:py-8">
            <div className={`lesson-surface mx-auto w-full ${projectorMode ? 'max-w-[1840px]' : 'max-w-[1600px]'}`}>
              <ErrorBoundary onReset={handleSelectHome}>
                <Suspense fallback={<PageLoader />}>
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
                  <CompetitionPage
                    onSelectTopic={handleSelectTopic}
                    onNavigateView={handleNavigateView}
                  />
                ) : activeView === 'lab' ? (
                  <ResearchLabPage projectorMode={projectorMode} />
                ) : activeView === 'independent-work' ? (
                  <MustaqilIshPage
                    projectorMode={projectorMode}
                    initialStudentId={inspectStudentId}
                  />
                ) : activeView === 'news' ? (
                  <NewsPage
                    onSelectTopic={handleSelectTopic}
                    projectorMode={projectorMode}
                  />
                ) : activeView === 'analytics' ? (
                  <AnalyticsPage
                    onSelectTopic={handleSelectTopic}
                    onOpenStudentWork={handleOpenStudentIndependentWork}
                  />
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
                </Suspense>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {!showSplash && (
        <Suspense fallback={null}>
          <FloatingAiTutor
            currentTopic={activeTopic}
            projectorMode={projectorMode}
            onOpenOfflineCalculator={() => handleNavigateView('calculator')}
          />
        </Suspense>
      )}
    </>
  );
}
