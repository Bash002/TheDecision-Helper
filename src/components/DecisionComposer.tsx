import React, { useState } from 'react';
import { ArrowRight, Layers, ListChecks, Plus, Table2, X } from 'lucide-react';
import type { AnalyzeDecisionRequest, FrameworkTab, TimeHorizon } from '../types/decision';
import { STARTER_PROMPTS } from '../data/sampleDecision';

interface DecisionComposerProps {
  onAnalyze: (payload: AnalyzeDecisionRequest) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  onDismissError: () => void;
  hasExistingDecisions: boolean;
  onOpenSample?: () => void;
}

export const DecisionComposer: React.FC<DecisionComposerProps> = ({
  onAnalyze,
  isLoading,
  error,
  onDismissError,
  hasExistingDecisions,
  onOpenSample,
}) => {
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [context, setContext] = useState('');
  const [horizon, setHorizon] = useState<TimeHorizon>('medium');
  const [preferredFramework, setPreferredFramework] = useState<FrameworkTab>('pros_cons');
  const [ceoImageError, setCeoImageError] = useState(false);

  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, idx) => idx !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const applyStarter = (starter: (typeof STARTER_PROMPTS)[number]) => {
    setPrompt(starter.prompt);
    setOptions(starter.options);
    setContext(starter.context);
    setHorizon(starter.horizon);
    onDismissError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    await onAnalyze({
      prompt: prompt.trim(),
      options: options.map((o) => o.trim()).filter(Boolean),
      context: context.trim(),
      horizon,
      preferredFramework,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      {/* Main Side-by-Side Split: Leadership CEO Panel (Left) + Composer (Right) */}
      <div className="grid items-stretch gap-6 md:grid-cols-12">
        {/* Right Column — Editorial Heading + Decision Form */}
        <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-forest-200 bg-white md:order-2 md:col-span-7 lg:col-span-8">
          <div className="grid grid-cols-2">
            <div className="h-1.5 bg-forest-900" />
            <div className="h-1.5 bg-gold-500" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between p-6 sm:p-9">
            <div>
              <p className="text-xs font-semibold text-gold-800">
                Structured Decision Journal
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-forest-900 text-balance sm:text-4xl">
                Think through hard choices with clarity.
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-forest-700 sm:text-base">
                Describe your dilemma once to compare trade-offs through a Pros & Cons list, a
                weighted Comparison Table, and a SWOT analysis.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-6 flex items-start justify-between gap-4 rounded-md border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-900"
                >
                  <div>
                    <p className="font-semibold">Unable to complete analysis</p>
                    <p className="mt-0.5">{error}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onDismissError}
                    className="shrink-0 rounded p-1 text-gold-800 hover:bg-gold-100"
                    aria-label="Dismiss error"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="mt-7 space-y-6">
                <div>
                  <label
                    htmlFor="decision-prompt"
                    className="block font-display text-sm font-bold text-forest-900"
                  >
                    Your Decision Prompt
                  </label>
                  <textarea
                    id="decision-prompt"
                    rows={4}
                    required
                    disabled={isLoading}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Should I leave my full-time job to start a boutique consulting practice this spring, or wait until I save 12 months of runway?"
                    className="mt-2 w-full rounded-md border border-forest-200 bg-forest-50/40 px-4 py-3 text-sm leading-relaxed text-forest-900 placeholder:text-forest-700/45 focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-800/10 disabled:bg-forest-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-display text-sm font-bold text-forest-900">
                        Options to Compare
                      </span>
                      <span className="ml-2 text-xs text-forest-700/75">
                        Optional — leave blank for AI suggestions
                      </span>
                    </div>
                    {options.length < 4 && (
                      <button
                        type="button"
                        onClick={handleAddOption}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-gold-800 hover:text-gold-900 whitespace-nowrap shrink-0 disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add option
                      </button>
                    )}
                  </div>

                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    {options.map((opt, idx) => {
                      const isEven = idx % 2 === 0;
                      return (
                        <div key={idx} className="relative flex items-center">
                          <input
                            type="text"
                            disabled={isLoading}
                            value={opt}
                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                            placeholder={`Option ${idx + 1} (e.g., ${idx === 0 ? 'Go for it now' : 'Wait 6 months'})`}
                            aria-label={`Option ${idx + 1}`}
                            className={`w-full rounded-md border px-3.5 py-2 pr-9 text-sm text-forest-900 placeholder:text-forest-700/45 focus:bg-white focus:outline-none disabled:bg-forest-50 ${
                              isEven
                                ? 'border-forest-200 bg-forest-50/40 focus:border-forest-800'
                                : 'border-gold-200 bg-gold-50/50 focus:border-gold-600'
                            }`}
                          />
                          {options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveOption(idx)}
                              disabled={isLoading}
                              aria-label={`Remove option ${idx + 1}`}
                              className="absolute right-2 rounded p-1 text-forest-700/50 hover:bg-gold-50 hover:text-gold-900"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="decision-context"
                    className="block font-display text-sm font-bold text-forest-900"
                  >
                    Priorities & Constraints{' '}
                    <span className="font-normal text-forest-700/70">(Optional)</span>
                  </label>
                  <input
                    id="decision-context"
                    type="text"
                    disabled={isLoading}
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="e.g., Maximum $15k budget, value flexibility, lower risk this year"
                    className="mt-2 w-full rounded-md border border-forest-200 bg-forest-50/40 px-4 py-2.5 text-sm text-forest-900 placeholder:text-forest-700/45 focus:border-forest-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-800/10 disabled:bg-forest-50"
                  />
                </div>

                <div className="grid gap-5 border-t border-forest-100 pt-5 xl:grid-cols-2">
                  <div>
                    <span className="block text-xs font-semibold text-forest-900">Time Horizon</span>
                    <div className="mt-1.5 flex items-center gap-1 rounded-md border border-forest-100 bg-forest-50 p-1">
                      {(
                        [
                          { id: 'short', label: 'Short-term' },
                          { id: 'medium', label: 'Medium' },
                          { id: 'long', label: 'Long-term' },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={isLoading}
                          onClick={() => setHorizon(item.id)}
                          className={`flex-1 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            horizon === item.id
                              ? 'bg-forest-900 text-white'
                              : 'text-forest-700 hover:bg-white hover:text-forest-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-forest-900">
                      Starting View
                    </span>
                    <div className="mt-1.5 flex items-center gap-1 rounded-md border border-gold-200 bg-gold-50/70 p-1">
                      {(
                        [
                          { id: 'pros_cons', label: 'Pros & Cons', Icon: ListChecks },
                          { id: 'comparison', label: 'Table', Icon: Table2 },
                          { id: 'swot', label: 'SWOT', Icon: Layers },
                        ] as const
                      ).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          disabled={isLoading}
                          onClick={() => setPreferredFramework(id)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            preferredFramework === id
                              ? 'bg-gold-500 text-forest-950'
                              : 'text-gold-900/80 hover:bg-white hover:text-forest-900'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-forest-100 pt-6">
              <p className="text-xs text-forest-700">
                All three analysis frameworks are prepared together for instant switching.
              </p>
              <button
                type="submit"
                disabled={!prompt.trim() || isLoading}
                className="inline-flex items-center gap-2 rounded-md bg-forest-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 disabled:cursor-not-allowed disabled:bg-forest-200 disabled:text-forest-700 whitespace-nowrap shrink-0"
              >
                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Analyzing Decision...
                  </>
                ) : (
                  <>
                    Analyze Decision
                    <ArrowRight className="h-4 w-4 text-gold-400" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Left Column — Side Leadership / CEO Rail */}
        <aside className="flex flex-col overflow-hidden rounded-lg border border-forest-200 bg-forest-900 text-white md:order-1 md:col-span-5 lg:col-span-4">
          <div className="h-1.5 w-full bg-gold-500" />

          <div className="relative bg-forest-50">
            {!ceoImageError ? (
              <img
                src="/assets/aistudio/Ayoluwabami_Mins2_19042db0.jpeg"
                alt="Chief Executive Officer of The Decision-Helper"
                referrerPolicy="no-referrer"
                onError={() => setCeoImageError(true)}
                className="aspect-[4/4.2] max-h-[380px] w-full object-cover object-top"
              />
            ) : (
              <div className="flex aspect-[4/4.2] max-h-[380px] w-full items-center justify-center bg-forest-800 text-gold-400">
                <span className="font-display text-3xl font-bold">CEO</span>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
            <div>
              <p className="text-xs font-semibold text-gold-400">
                Leadership · The Decision-Helper
              </p>
              <h2 className="mt-2 font-display text-xl font-bold leading-snug tracking-tight text-white text-balance">
                Better choices come from seeing every side clearly.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-100">
                Built to strip away noise and bias when high-stakes decisions matter most—putting
                pros, cons, weighted trade-offs, and risks side by side so you can act with
                conviction.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-forest-800 pt-4 text-xs text-forest-100">
              <span className="font-semibold text-gold-400">Chief Executive Officer</span>
              <span aria-hidden="true" className="text-forest-700">
                ·
              </span>
              <span>The Decision-Helper</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Full-Width Starter Scenarios Row Below */}
      <div className="mt-10 overflow-hidden rounded-lg border border-forest-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-forest-200 bg-forest-50/70 px-6 py-3.5">
          <h2 className="font-display text-sm font-bold text-forest-900">
            Start with an example scenario
          </h2>
          {hasExistingDecisions && onOpenSample && (
            <button
              type="button"
              onClick={onOpenSample}
              className="text-xs font-semibold text-gold-800 hover:text-forest-900 hover:underline whitespace-nowrap shrink-0"
            >
              Open sample analysis →
            </button>
          )}
        </div>

        <div className="grid divide-y divide-forest-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {STARTER_PROMPTS.map((starter, idx) => {
            const isGold = idx === 1;
            return (
              <button
                key={starter.label}
                type="button"
                disabled={isLoading}
                onClick={() => applyStarter(starter)}
                className="group flex flex-col justify-between p-6 text-left transition-colors hover:bg-forest-50/40 disabled:opacity-50"
              >
                <div>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isGold ? 'text-gold-800' : 'text-forest-700'
                    }`}
                  >
                    0{idx + 1}. {starter.label}
                  </span>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-forest-900/80 group-hover:text-forest-900">
                    {starter.prompt}
                  </p>
                </div>
                <span
                  className={`mt-4 text-xs font-semibold ${
                    isGold
                      ? 'text-gold-800 group-hover:text-gold-900'
                      : 'text-forest-800 group-hover:text-forest-950'
                  }`}
                >
                  Load scenario →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
