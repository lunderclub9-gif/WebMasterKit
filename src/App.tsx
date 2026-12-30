import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ToolsDirectoryPage } from './pages/ToolsDirectoryPage';
import { ToolDetailPage } from './pages/ToolDetailPage';
import { DataSyncPage } from './pages/DataSyncPage';
import { GuidesPage, InfoPage, NotFoundPage, WorkflowsPage } from './pages/SecondaryPages';
import { getToolById, type ToolCategory } from './data/tools';
import { TRANSLATIONS } from './lib/i18n/translations';
import {
  db,
  type DatabaseDiagnostic,
  type LocaleCode,
  type SyncMetadata,
  type ThemeMode,
  type ToolHistoryEntry,
  type UserDataSnapshot,
} from './lib/database';

function setMetaTag(selector: string, attribute: string, content: string) {
  let el = document.querySelector(selector);
  if (!el) return;
  el.setAttribute(attribute, content);
}

export default function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [locale, setLocale] = useState<LocaleCode>('en');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<ToolHistoryEntry[]>([]);
  const [diagnostic, setDiagnostic] = useState<DatabaseDiagnostic | null>(null);
  const [syncMeta, setSyncMeta] = useState<SyncMetadata | null>(null);
  const [searchSeed, setSearchSeed] = useState('');
  const [handoff, setHandoff] = useState<{ toolId: string; payload: string } | null>(null);

  const dict = TRANSLATIONS[locale];

  // Hydrate preferences, favorites, history, and database diagnostics
  useEffect(() => {
    let active = true;
    (async () => {
      const [diag, prefs, favs, hist, meta] = await Promise.all([
        db.init(),
        db.getPreferences(),
        db.getFavorites(),
        db.getHistory(),
        db.getSyncMetadata(),
      ]);
      if (!active) return;
      setDiagnostic(diag);
      setTheme(prefs.theme);
      setLocale(prefs.locale);
      setFavorites(favs);
      setHistory(hist);
      setSyncMeta(meta);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#0B0B0D' : '#F5F4F6');
  }, [theme]);

  // Sync language and RTL direction on <html>
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  // Sync dynamic SEO title & description per route
  useEffect(() => {
    let title = 'WebMasterKit – Free Online Tools for Developers & SEO';
    let desc =
      'Free browser-based JSON, YAML, CSV, Regex, HTML, CSS, and SEO generators. Process data locally with no accounts, no limits, and no uploads.';

    if (path.startsWith('/tools/')) {
      const slug = path.replace('/tools/', '').split('/')[0];
      const tool = getToolById(slug);
      if (tool) {
        title = tool.metaTitle;
        desc = tool.metaDescription;
      }
    } else if (path === '/tools') {
      title = 'All 15 Free Tools | WebMasterKit';
    } else if (path.startsWith('/category/')) {
      const cat = path.replace('/category/', '') as ToolCategory;
      if (dict.categories[cat]) {
        title = `${dict.categories[cat]} | WebMasterKit`;
      }
    } else if (path === '/workflows') {
      title = 'Connected Tool Workflows | WebMasterKit';
    } else if (path === '/guides') {
      title = 'Practical SEO & Developer Guides | WebMasterKit';
    } else if (path === '/data') {
      title = 'Data, Storage & Sync | WebMasterKit';
    } else if (path === '/about') {
      title = 'About | WebMasterKit';
    } else if (path === '/privacy') {
      title = 'Privacy Policy | WebMasterKit';
    }

    document.title = title;
    setMetaTag('meta[name="description"]', 'content', desc);
    setMetaTag('meta[property="og:title"]', 'content', title);
    setMetaTag('meta[property="og:description"]', 'content', desc);
  }, [path, dict]);

  // Handle browser back/forward
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (nextPath.startsWith('/tools/')) {
      const slug = nextPath.replace('/tools/', '').split('/')[0];
      if (getToolById(slug)) {
        db.recordToolUse(slug).then(setHistory);
      }
    }
  }, []);

  const handleToggleTheme = async () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    await db.savePreferences({ theme: next, locale, updatedAt: new Date().toISOString() });
  };

  const handleChangeLocale = async (nextLocale: LocaleCode) => {
    setLocale(nextLocale);
    await db.savePreferences({ theme, locale: nextLocale, updatedAt: new Date().toISOString() });
  };

  const handleToggleFavorite = async (toolId: string) => {
    const next = await db.toggleFavorite(toolId);
    setFavorites(next);
    setSyncMeta(await db.getSyncMetadata());
  };

  const handleSendToTool = (targetToolId: string, payload: string) => {
    setHandoff({ toolId: targetToolId, payload });
    navigate(`/tools/${targetToolId}`);
  };

  const handleSearchSubmit = (query: string) => {
    setSearchSeed(query);
    navigate('/tools');
  };

  const handleExportBackup = (): Promise<UserDataSnapshot> => db.exportSnapshot();

  const handleImportBackup = async (snapshot: UserDataSnapshot) => {
    const res = await db.importSnapshot(snapshot);
    setTheme(snapshot.preferences.theme);
    setLocale(snapshot.preferences.locale);
    setFavorites(await db.getFavorites());
    setHistory(await db.getHistory());
    return res;
  };

  const handleClearLocal = async () => {
    await db.clearLocalData();
    setTheme('dark');
    setLocale('en');
    setFavorites([]);
    setHistory([]);
    setSyncMeta(await db.getSyncMetadata());
  };

  const renderPage = () => {
    if (path === '/' || path === '') {
      return (
        <HomePage
          dict={dict}
          locale={locale}
          favorites={favorites}
          history={history}
          onNavigate={navigate}
          onSearchSubmit={handleSearchSubmit}
          onToggleFavorite={handleToggleFavorite}
        />
      );
    }

    if (path === '/tools') {
      return (
        <ToolsDirectoryPage
          key={`tools-${searchSeed}`}
          dict={dict}
          locale={locale}
          initialCategory="all"
          initialQuery={searchSeed}
          favorites={favorites}
          onNavigate={navigate}
          onToggleFavorite={handleToggleFavorite}
        />
      );
    }

    if (path.startsWith('/category/')) {
      const cat = path.replace('/category/', '').split('/')[0];
      if (cat === 'seo' || cat === 'developer' || cat === 'converters' || cat === 'text') {
        return (
          <ToolsDirectoryPage
            key={`cat-${cat}`}
            dict={dict}
            locale={locale}
            initialCategory={cat}
            favorites={favorites}
            onNavigate={navigate}
            onToggleFavorite={handleToggleFavorite}
          />
        );
      }
    }

    if (path.startsWith('/tools/')) {
      const slug = path.replace('/tools/', '').split('/')[0];
      const tool = getToolById(slug);
      if (tool) {
        return (
          <ToolDetailPage
            tool={tool}
            dict={dict}
            locale={locale}
            isFavorite={favorites.includes(tool.id)}
            favorites={favorites}
            handoffData={handoff?.toolId === tool.id ? handoff.payload : undefined}
            onNavigate={navigate}
            onSendToTool={handleSendToTool}
            onToggleFavorite={handleToggleFavorite}
          />
        );
      }
    }

    if (path === '/workflows') {
      return <WorkflowsPage locale={locale} onNavigate={navigate} />;
    }

    if (path === '/guides') {
      return <GuidesPage onNavigate={navigate} />;
    }

    if (path === '/data') {
      return (
        <DataSyncPage
          diagnostic={diagnostic}
          syncMeta={syncMeta}
          favorites={favorites}
          history={history}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onClearLocal={handleClearLocal}
          onSyncNow={db.syncNow ? () => db.syncNow!().then(async (r) => { setSyncMeta(await db.getSyncMetadata()); return r; }) : undefined}
        />
      );
    }

    if (path === '/about') {
      return (
        <InfoPage
          title="About WebMasterKit"
          subtitle="An independent, privacy-first suite of free browser tools built for developers, site owners, and creators."
          sections={[
            {
              heading: '100% Free Core Tools',
              body: 'Every utility on WebMasterKit is permanently free with no mandatory registration, no trial timers, no watermarks, and no artificial export restrictions.',
            },
            {
              heading: 'Local-First Architecture',
              body: 'Tools run directly inside your browser using JavaScript and well-maintained open-source libraries (js-yaml, PapaParse). Your text, JSON, CSV, and metadata inputs never need to be uploaded to a server.',
            },
            {
              heading: 'Owner & Legal Details',
              body: '[Owner / Publisher name, business location, and official contact details should be inserted by the site owner prior to public AdSense review.]',
            },
          ]}
        />
      );
    }

    if (path === '/contact') {
      return (
        <InfoPage
          title="Contact"
          subtitle="Questions, bug reports, or tool suggestions."
          sections={[
            {
              heading: 'Contact email',
              body: 'Replace this placeholder with your public support email before launching (for example: [contact@yourdomain.tld]). Do not collect sensitive data via unencrypted contact forms.',
            },
            {
              heading: 'Reporting a bug',
              body: 'Include the tool name, browser version, and a small synthetic example (never paste passwords, API keys, or private customer data).',
            },
          ]}
        />
      );
    }

    if (path === '/privacy') {
      return (
        <InfoPage
          title="Privacy Policy"
          subtitle="Plain-language explanation of how WebMasterKit handles data."
          sections={[
            {
              heading: 'Local tool processing',
              body: 'All 15 browser tools execute locally on your device. Tool inputs (JSON, YAML, CSV, HTML, CSS, Regex patterns, and URLs) are not transmitted to WebMasterKit servers.',
            },
            {
              heading: 'Local browser storage',
              body: 'Theme preference, selected language, favorites, recently used tool IDs, and optional presets are saved locally in IndexedDB and localStorage. You can export or delete them at any time on the Data & Sync page.',
            },
            {
              heading: 'Optional cloud sync',
              body: 'If an operator enables optional Supabase Cloud or Hybrid mode, only user-authorized preference/favorite records are synchronized under Row Level Security (RLS). Tool text inputs are not synced by default.',
            },
            {
              heading: 'Advertising and EEA / UK / Switzerland consent',
              body: 'Advertising is currently disabled until a live domain is approved and configured. If Google AdSense is enabled later, a Google-certified CMP integrating with IAB TCF will be required for visitors in the EEA, UK, and Switzerland before personalized advertising runs.',
            },
          ]}
        />
      );
    }

    if (path === '/cookies') {
      return (
        <InfoPage
          title="Cookie Policy"
          subtitle="How storage technologies are used on this site."
          sections={[
            {
              heading: 'Essential local storage',
              body: 'WebMasterKit currently sets no advertising or third-party tracking cookies. Only local browser storage (localStorage / IndexedDB) is used to remember your theme, language, favorites, and recent tools.',
            },
            {
              heading: 'Future advertising cookies',
              body: 'If third-party advertising such as Google AdSense is activated in the future, this policy will be updated to list participating ad technology partners and link directly to the certified consent management controls.',
            },
          ]}
        />
      );
    }

    if (path === '/terms') {
      return (
        <InfoPage
          title="Terms of Use"
          subtitle="Simple, fair rules for using WebMasterKit."
          sections={[
            {
              heading: 'Provided as-is',
              body: 'WebMasterKit tools are provided free of charge for lawful development, publishing, and educational tasks without warranty. Always validate critical production configs, sitemaps, and code before deployment.',
            },
            {
              heading: 'No abuse',
              body: 'Do not use automated scraping or abusive traffic to disrupt the static hosting infrastructure.',
            },
          ]}
        />
      );
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header dict={dict} currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer
        dict={dict}
        theme={theme}
        locale={locale}
        onToggleTheme={handleToggleTheme}
        onChangeLocale={handleChangeLocale}
        onNavigate={navigate}
      />
    </div>
  );
}
