import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import SplashScreen from './components/SplashScreen';
import { getTopicById } from './data/topics';
import { TOPIC_COMPONENTS } from './topics';

function getInitialViewFromHash() {
  const hash = window.location.hash;
  if (hash.startsWith('#mavzu-')) {
    const id = Number(hash.replace('#mavzu-', ''));
    if (getTopicById(id)) {
      return id;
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

export default function App() {
  const [activeView, setActiveView] = useState(getInitialViewFromHash);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projectorMode, setProjectorMode] = useState(false);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [showSplash, setShowSplash] = useState(true);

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

  // URL hash o'zgarishini kuzatish (brauzer Orqaga/Oldinga tugmalari uchun)
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(getInitialViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Escape tugmasi bilan mobil menyuni yoki proyektor rejimini yopish
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (sidebarOpen) {
          setSidebarOpen(false);
        } else if (projectorMode) {
          setProjectorMode(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, projectorMode]);

  const handleSelectHome = () => {
    setActiveView('home');
    window.location.hash = 'bosh-sahifa';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId) => {
    setActiveView(topicId);
    window.location.hash = `mavzu-${topicId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isHome = activeView === 'home';
  const activeTopic = !isHome ? getTopicById(activeView) : null;
  const ActiveTopicComponent = activeTopic ? TOPIC_COMPONENTS[activeTopic.id] : null;

  const currentTitle = isHome
    ? 'Bosh sahifa — Umumiy ko‘rinish'
    : activeTopic
      ? `${activeTopic.id}. ${activeTopic.title}`
      : 'Bosh sahifa';

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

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
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        projectorMode={projectorMode}
      />

      {/* O'ng taraf: Yuqori panel + Asosiy dars maydoni */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          currentTitle={currentTitle}
          isHome={isHome}
          onOpenSidebar={() => setSidebarOpen(true)}
          onSelectHome={handleSelectHome}
          projectorMode={projectorMode}
          onToggleProjector={() => setProjectorMode((prev) => !prev)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className={`mx-auto w-full ${projectorMode ? 'max-w-7xl' : 'max-w-6xl'}`}>
            {isHome || !ActiveTopicComponent ? (
              <Dashboard
                onSelectTopic={handleSelectTopic}
                projectorMode={projectorMode}
              />
            ) : (
              <ActiveTopicComponent
                key={activeTopic.id}
                onSelectTopic={handleSelectTopic}
              />
            )}
          </div>
        </main>
      </div>
      </div>
    </>
  );
}
