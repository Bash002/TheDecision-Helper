import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Compass,
  HelpCircle,
  Layers,
  ListChecks,
  RefreshCw,
  Table2,
  X,
} from 'lucide-react';
import type { DecisionAnalysis, FrameworkTab } from '../types/decision';
import { ProsConsView } from './ProsConsView';
import { ComparisonTableView } from './ComparisonTableView';
import { SwotAnalysisView } from './SwotAnalysisView';

interface DecisionWorkspaceProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
  onRefineDecision: (instruction: string) => Promise<void>;
  isRefining: boolean;
  refineError: string | null;
  onDismissRefineError: () => void;
}

const HORIZON_LABEL = {
  short: 'Short-term horizon',
  medium: 'Medium-term horizon',
  long: 'Long-term horizon',
};

const FRAMEWORK_TABS: Array<{
  id: FrameworkTab;
  label: string;
  Icon: typeof ListChecks;
}> = [
  { id: 'pros_cons', label: 'Pros & Cons', Icon: ListChecks },
  { id: 'comparison', label: 'Comparison Table', Icon: Table2 },
  { id: 'swot', label: 'SWOT Analysis', Icon: Layers },
];

export const DecisionWorkspace: React.FC<DecisionWorkspaceProps> = ({
  analysis,
  onUpdateAnalysis,
  onRefineDecision,
  isRefining,
  refineError,
  onDismissRefineError,
}) => {
  const [activeTab, setActiveTab] = useState<FrameworkTab>(
    analysis.preferredFramework || 'pros_cons'
  );
  const [refineInput, setRefineInput] = useState('');

  React.useEffect(() => {
    setActiveTab(analysis.preferredFramework || 'pros_cons');
  }, [analysis.id]);

  const handleTabChange = (tab: FrameworkTab) => {
    setActiveTab(tab);
    onUpdateAnalysis({
      ...analysis,
      preferredFramework: tab,
    });
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || isRefining) return;
    const instruction = refineInput.trim();
    await onRefineDecision(instruction);
    setRefineInput('');
  };

  const formattedDate = new Date(analysis.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
      {/* Light Editorial Title Sheet */}
      <header className="overflow-hidden rounded-lg border border-forest-200 bg-white">
        <div className="grid grid-cols-2">
          <div className="h-1 bg-forest-900" />
          <div className="h-1 bg-gold-500" />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-forest-700">
            <span className="font-semibold text-gold-800">
              {analysis.options.length} options evaluated
            </span>
            <span aria-hidden="true">·</span>
            <span>{HORIZON_LABEL[analysis.horizon]}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {formattedDate}</span>
          </div>

          <h1 className="mt-2.5 max-w-4xl font-display text-2xl font-bold tracking-tight text-forest-900 text-balance sm:text-4xl">
            {analysis.title}
          </h1>

          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-forest-900/80 sm:text-base">
            {analysis.summary}
          </p>

          {analysis.context && (
            <p className="mt-3 max-w-4xl text-xs text-forest-700">
              <span className="font-semibold text-forest-900">Context:</span> {analysis.context}
            </p>
          )}

          {/* Segmented Framework Selector */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-forest-100 pt-5">
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-md border border-forest-200 bg-forest-50 p-1"
              role="tablist"
              aria-label="Decision analysis frameworks"
            >
              {FRAMEWORK_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(id)}
                    className={`inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                      isActive
                        ? 'bg-forest-900 text-white'
                        : 'text-forest-700 hover:bg-white hover:text-forest-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-gold-400' : ''}`} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Active Framework Content */}
      <div className="py-8">
        {activeTab === 'pros_cons' && (
          <ProsConsView analysis={analysis} onUpdateAnalysis={onUpdateAnalysis} />
        )}
        {activeTab === 'comparison' && (
          <ComparisonTableView analysis={analysis} onUpdateAnalysis={onUpdateAnalysis} />
        )}
        {activeTab === 'swot' && (
          <SwotAnalysisView analysis={analysis} onUpdateAnalysis={onUpdateAnalysis} />
        )}
      </div>

      {/* Refine Bar — Gold-Tinted Editorial Strip */}
      <section className="no-print rounded-lg border border-gold-200 bg-gold-50 p-6">
        <div>
          <h2 className="font-display text-base font-bold text-forest-900">
            Test a new scenario or constraint
          </h2>
          <p className="mt-0.5 text-xs text-gold-900/80">
            Ask AI to add an option, shift priorities, or stress-test a new assumption.
          </p>
        </div>

        {refineError && (
          <div
            role="alert"
            className="mt-3 flex items-start justify-between gap-3 rounded-md border border-gold-200 bg-white px-3.5 py-2.5 text-xs text-gold-900"
          >
            <span>{refineError}</span>
            <button
              type="button"
              onClick={onDismissRefineError}
              aria-label="Dismiss error"
              className="text-gold-800 hover:text-gold-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={handleRefineSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            disabled={isRefining}
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            placeholder="e.g., What if I negotiate a 4-day workweek, or add a third option to consult part-time?"
            className="flex-1 rounded-md border border-gold-200 bg-white px-4 py-2.5 text-sm text-forest-900 placeholder:text-forest-700/45 focus:border-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-800/10 disabled:bg-white/70"
          />
          <button
            type="submit"
            disabled={!refineInput.trim() || isRefining}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:bg-gold-200 disabled:text-gold-900/60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${isRefining ? 'animate-spin' : ''}`} />
            {isRefining ? 'Refining...' : 'Refine Analysis'}
          </button>
        </form>
      </section>

      {/* Unified 3-Column Editorial Insight Ledger */}
      <section className="mt-8 overflow-hidden rounded-lg border border-forest-200 bg-white">
        <div className="grid divide-y divide-forest-200 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <div className="p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 text-gold-700" />
              <h2 className="font-display text-base font-bold text-forest-900">
                Blind Spots & Watch-Outs
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-forest-900/85">
              {analysis.blindSpots.map((spot, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-gold-800 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{spot}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-4 w-4 text-forest-700" />
              <h2 className="font-display text-base font-bold text-forest-900">
                Questions to Break the Tie
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-forest-900/85">
              {analysis.clarifyingQuestions.map((q, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-forest-700 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-forest-50/70 p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 text-forest-900" />
              <h2 className="font-display text-base font-bold text-forest-900">
                Balanced Synthesis
              </h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-forest-900/85">
              {analysis.balancedRecommendation}
            </p>

            <div className="mt-5 border-t border-forest-200 pt-4">
              <span className="block text-xs font-semibold text-forest-900">
                Record Your Verdict
              </span>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {analysis.options.map((opt) => {
                  const selected = analysis.chosenOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateAnalysis({
                          ...analysis,
                          chosenOptionId: selected ? null : opt.id,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'border-gold-500 bg-gold-500 text-forest-950'
                          : 'border-forest-200 bg-white text-forest-900 hover:border-forest-800'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {opt.name}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={analysis.userNotes}
                onChange={(e) =>
                  onUpdateAnalysis({
                    ...analysis,
                    userNotes: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
                placeholder="Write your final reasoning or next action step..."
                aria-label="Personal decision notes"
                className="mt-3 w-full rounded border border-forest-200 bg-white px-3 py-2 text-xs leading-relaxed text-forest-900 placeholder:text-forest-700/45 focus:border-forest-800 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
