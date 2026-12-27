import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AnalyzeDecisionRequest, DecisionAnalysis } from './types/decision';
import { SAMPLE_DECISION } from './data/sampleDecision';
import { DecisionComposer } from './components/DecisionComposer';
import { DecisionWorkspace } from './components/DecisionWorkspace';
import { buildDecisionMarkdown } from './utils/exportMarkdown';

const STORAGE_KEY = 'choicemind.decisions.v1';

function loadSavedDecisions(): DecisionAnalysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [SAMPLE_DECISION];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as DecisionAnalysis[];
    }
    return [SAMPLE_DECISION];
  } catch {
    return [SAMPLE_DECISION];
  }
}

export default function App() {
  const [decisions, setDecisions] = useState<DecisionAnalysis[]>(() => loadSavedDecisions());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [footerImageError, setFooterImageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // Ignore storage quota issues
    }
  }, [decisions]);

  const activeDecision = useMemo(
    () => decisions.find((d) => d.id === activeId) || null,
    [decisions, activeId]
  );

  const filteredDecisions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return decisions;
    return decisions.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.prompt.toLowerCase().includes(q) ||
        d.options.some((o) => o.name.toLowerCase().includes(q))
    );
  }, [decisions, searchQuery]);

  const handleAnalyzeDecision = async (payload: AnalyzeDecisionRequest) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const response = await fetch('/api/decisions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to analyze decision.');
      }
      const created = data.analysis as DecisionAnalysis;
      setDecisions((prev) => [created, ...prev]);
      setActiveId(created.id);
      setDrawerOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach analysis service.';
      setAnalyzeError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefineDecision = async (instruction: string) => {
    if (!activeDecision) return;
    setIsRefining(true);
    setRefineError(null);
    try {
      const response = await fetch('/api/decisions/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentAnalysis: activeDecision,
          refinementInstruction: instruction,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to refine analysis.');
      }
      const updated = data.analysis as DecisionAnalysis;
      setDecisions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to refine analysis.';
      setRefineError(msg);
    } finally {
      setIsRefining(false);
    }
  };

  const handleUpdateDecision = (updated: DecisionAnalysis) => {
    setDecisions((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDeleteDecision = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDecisions((prev) => prev.filter((d) => d.id !== id));
    if (activeId === id) {
      setActiveId(null);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!activeDecision) return;
    try {
      const md = buildDecisionMarkdown(activeDecision);
      await navigator.clipboard.writeText(md);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownloadMarkdown = () => {
    if (!activeDecision) return;
    const md = buildDecisionMarkdown(activeDecision);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = activeDecision.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'decision-analysis'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8FC] text-forest-900">
      {/* Crisp Light Top Bar — Forest Green & Burnished Gold */}
      <header className="no-print sticky top-0 z-30 border-b border-forest-200 bg-white">
        <div className="h-1 w-full bg-gradient-to-r from-forest-900 via-forest-800 to-gold-500" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setAnalyzeError(null);
            }}
            className="font-display text-lg font-bold tracking-tight text-forest-900 transition-colors hover:text-gold-800 whitespace-nowrap shrink-0"
          >
            The Decision-Helper
          </button>

          {/* Zone 2: Clean single-line text navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-forest-700 md:flex"
          >
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setAnalyzeError(null);
              }}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                !activeDecision
                  ? 'border-gold-500 font-semibold text-forest-900'
                  : 'border-transparent hover:border-forest-200 hover:text-forest-900'
              }`}
            >
              Compose
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeDecision) return;
                if (decisions.length > 0) setActiveId(decisions[0].id);
              }}
              disabled={decisions.length === 0}
              className={`border-b-2 py-0.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 ${
                activeDecision
                  ? 'border-gold-500 font-semibold text-forest-900'
                  : 'border-transparent hover:border-forest-200 hover:text-forest-900'
              }`}
            >
              Analysis
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="border-b-2 border-transparent py-0.5 transition-colors hover:border-forest-200 hover:text-forest-900 whitespace-nowrap shrink-0"
            >
              Library ({decisions.length})
            </button>
            {activeDecision && (
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="border-b-2 border-transparent py-0.5 transition-colors hover:border-forest-200 hover:text-forest-900 whitespace-nowrap shrink-0"
              >
                Export
              </button>
            )}
          </nav>

          {/* Zone 3: 1 primary CTA action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="text-xs font-medium text-forest-700 hover:text-forest-900 md:hidden whitespace-nowrap shrink-0"
            >
              Library ({decisions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setAnalyzeError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-gold-500 px-4 py-2 text-xs font-semibold text-forest-950 transition-colors hover:bg-gold-400 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              New Decision
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeDecision ? (
          <>
            <div className="no-print border-b border-forest-100 bg-forest-50/70">
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
                <div className="flex min-w-0 items-center gap-2 text-xs text-forest-700">
                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    className="font-medium hover:text-forest-900 hover:underline whitespace-nowrap shrink-0"
                  >
                    Decisions
                  </button>
                  <span aria-hidden="true" className="text-forest-200">
                    /
                  </span>
                  <span className="truncate font-semibold text-forest-900">
                    {activeDecision.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyMarkdown}
                    className="inline-flex items-center gap-1.5 rounded border border-forest-200 bg-white px-3 py-1 text-xs font-medium text-forest-900 transition-colors hover:bg-forest-50 whitespace-nowrap shrink-0"
                  >
                    {copiedMarkdown ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-forest-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Markdown
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded border border-gold-200 bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-900 transition-colors hover:bg-gold-100 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export .md
                  </button>
                </div>
              </div>
            </div>

            <DecisionWorkspace
              analysis={activeDecision}
              onUpdateAnalysis={handleUpdateDecision}
              onRefineDecision={handleRefineDecision}
              isRefining={isRefining}
              refineError={refineError}
              onDismissRefineError={() => setRefineError(null)}
            />
          </>
        ) : (
          <DecisionComposer
            onAnalyze={handleAnalyzeDecision}
            isLoading={isAnalyzing}
            error={analyzeError}
            onDismissError={() => setAnalyzeError(null)}
            hasExistingDecisions={decisions.length > 0}
            onOpenSample={() => {
              if (decisions.length > 0) {
                setActiveId(decisions[0].id);
              }
            }}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with CEO Portrait */}
      <footer className="no-print border-t border-forest-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            {!footerImageError ? (
              <img
                src="/assets/aistudio/Ayoluwabami_Mins2_19042db0.jpeg"
                alt="Chief Executive Officer of The Decision-Helper"
                referrerPolicy="no-referrer"
                onError={() => setFooterImageError(true)}
                className="h-10 w-10 rounded-full object-cover object-top ring-2 ring-gold-500/70"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-900 text-xs font-bold text-gold-400">
                CEO
              </div>
            )}
            <div className="text-xs">
              <p className="font-display font-bold text-forest-900">The Decision-Helper</p>
              <p className="text-forest-700">Led by our Chief Executive Officer</p>
            </div>
          </div>
          <p className="text-xs text-forest-700/80">
            Pros & Cons · Comparison Matrix · SWOT Analysis
          </p>
        </div>
      </footer>

      {/* Library Slide-Over Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-forest-950/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Decision library"
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-forest-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-forest-200 bg-forest-50 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-forest-900">
                  Decision Library
                </h2>
                <p className="text-xs text-forest-700 tabular-nums">
                  {decisions.length} saved locally
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close decision library"
                className="rounded p-1.5 text-forest-700 hover:bg-forest-100 hover:text-forest-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-forest-100 p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest-700/60" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search decisions..."
                  aria-label="Search saved decisions"
                  className="w-full rounded-md border border-forest-200 bg-forest-50/40 py-2 pl-9 pr-3 text-xs text-forest-900 placeholder:text-forest-700/50 focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {filteredDecisions.length === 0 ? (
                <div className="px-3 py-8 text-center text-xs text-forest-700">
                  {decisions.length === 0
                    ? 'Your analyzed decisions will appear here.'
                    : 'No matching decisions found.'}
                </div>
              ) : (
                <ul className="divide-y divide-forest-100">
                  {filteredDecisions.map((item) => {
                    const isSelected = item.id === activeDecision?.id;
                    const dateText = new Date(item.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    });
                    return (
                      <li key={item.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setActiveId(item.id);
                            setRefineError(null);
                            setDrawerOpen(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveId(item.id);
                              setRefineError(null);
                              setDrawerOpen(false);
                            }
                          }}
                          className={`group flex cursor-pointer items-start justify-between gap-2 px-3 py-3.5 transition-colors ${
                            isSelected ? 'bg-gold-50' : 'hover:bg-forest-50/60'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold leading-snug text-forest-900">
                              {item.title}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5 text-xs text-forest-700 tabular-nums">
                              <span>{item.options.length} options</span>
                              <span aria-hidden="true">·</span>
                              <span>{dateText}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteDecision(item.id, e)}
                            aria-label={`Delete ${item.title}`}
                            className="rounded p-1.5 text-forest-200 opacity-0 transition-opacity hover:bg-gold-100 hover:text-gold-900 group-hover:opacity-100 focus:opacity-100 shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-forest-100 p-4">
              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  setAnalyzeError(null);
                  setDrawerOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-forest-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
              >
                <Plus className="h-4 w-4" />
                Start New Decision
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
