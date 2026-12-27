import React, { useState } from 'react';
import { Eye, EyeOff, Minus, Plus, Star, Trash2 } from 'lucide-react';
import type { DecisionAnalysis, ImpactLevel, ProConItem } from '../types/decision';
import { getOptionTheme } from '../utils/optionColors';

interface ProsConsViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

const IMPACT_LABEL: Record<ImpactLevel, string> = {
  high: 'High impact',
  medium: 'Medium impact',
  low: 'Low impact',
};

const PRO_IMPACT_TEXT_CLASS: Record<ImpactLevel, string> = {
  high: 'text-forest-900 font-semibold',
  medium: 'text-forest-700 font-medium',
  low: 'text-forest-700/70',
};

const CON_IMPACT_TEXT_CLASS: Record<ImpactLevel, string> = {
  high: 'text-gold-900 font-semibold',
  medium: 'text-gold-800 font-medium',
  low: 'text-gold-800/70',
};

export const ProsConsView: React.FC<ProsConsViewProps> = ({ analysis, onUpdateAnalysis }) => {
  const [selectedOptionFilter, setSelectedOptionFilter] = useState<string>('all');
  const [showDismissed, setShowDismissed] = useState<boolean>(false);
  const [addingFor, setAddingFor] = useState<{ optionId: string; type: 'pros' | 'cons' } | null>(
    null
  );
  const [newText, setNewText] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newImpact, setNewImpact] = useState<ImpactLevel>('medium');

  const visibleOptions =
    selectedOptionFilter === 'all'
      ? analysis.options.map((opt, index) => ({ opt, index }))
      : analysis.options
          .map((opt, index) => ({ opt, index }))
          .filter(({ opt }) => opt.id === selectedOptionFilter);

  const toggleItemFlag = (
    optionId: string,
    listType: 'pros' | 'cons',
    itemId: string,
    flag: 'starred' | 'dismissed'
  ) => {
    const nextOptions = analysis.options.map((opt) => {
      if (opt.id !== optionId) return opt;
      return {
        ...opt,
        [listType]: opt[listType].map((item) =>
          item.id === itemId ? { ...item, [flag]: !item[flag] } : item
        ),
      };
    });
    onUpdateAnalysis({
      ...analysis,
      options: nextOptions,
      updatedAt: new Date().toISOString(),
    });
  };

  const removeCustomItem = (optionId: string, listType: 'pros' | 'cons', itemId: string) => {
    const nextOptions = analysis.options.map((opt) => {
      if (opt.id !== optionId) return opt;
      return {
        ...opt,
        [listType]: opt[listType].filter((item) => item.id !== itemId),
      };
    });
    onUpdateAnalysis({
      ...analysis,
      options: nextOptions,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingFor || !newText.trim()) return;
    const item: ProConItem = {
      id: `user-${addingFor.type}-${Date.now()}`,
      text: newText.trim(),
      detail: newDetail.trim() || 'Added from your personal notes.',
      impact: newImpact,
      timeframe: 'Personal factor',
      starred: true,
      userAdded: true,
    };

    const nextOptions = analysis.options.map((opt) => {
      if (opt.id !== addingFor.optionId) return opt;
      return {
        ...opt,
        [addingFor.type]: [item, ...opt[addingFor.type]],
      };
    });

    onUpdateAnalysis({
      ...analysis,
      options: nextOptions,
      updatedAt: new Date().toISOString(),
    });

    setNewText('');
    setNewDetail('');
    setNewImpact('medium');
    setAddingFor(null);
  };

  const dismissedTotal = analysis.options.reduce(
    (sum, opt) =>
      sum +
      opt.pros.filter((p) => p.dismissed).length +
      opt.cons.filter((c) => c.dismissed).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-forest-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setSelectedOptionFilter('all')}
            className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedOptionFilter === 'all'
                ? 'bg-forest-900 text-white'
                : 'text-forest-700 hover:bg-forest-50 hover:text-forest-900'
            }`}
          >
            All Options ({analysis.options.length})
          </button>
          {analysis.options.map((opt, idx) => {
            const theme = getOptionTheme(idx);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedOptionFilter(opt.id)}
                className={`max-w-[220px] truncate rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedOptionFilter === opt.id
                    ? theme.activeTab
                    : 'text-forest-700 hover:bg-forest-50 hover:text-forest-900'
                }`}
              >
                {opt.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-forest-700">
          <span>Navy marks pros · Sky blue marks cons</span>
          {dismissedTotal > 0 && (
            <button
              type="button"
              onClick={() => setShowDismissed(!showDismissed)}
              className="inline-flex items-center gap-1.5 rounded border border-forest-200 bg-white px-2.5 py-1 text-xs font-medium text-forest-900 hover:bg-forest-50 whitespace-nowrap shrink-0"
            >
              {showDismissed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showDismissed ? 'Hide dismissed' : `Show dismissed (${dismissedTotal})`}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {visibleOptions.map(({ opt: option, index: optIndex }) => {
          const theme = getOptionTheme(optIndex);
          const activePros = option.pros.filter((p) => showDismissed || !p.dismissed);
          const activeCons = option.cons.filter((c) => showDismissed || !c.dismissed);
          const starredPros = option.pros.filter((p) => p.starred && !p.dismissed).length;
          const starredCons = option.cons.filter((c) => c.starred && !c.dismissed).length;

          return (
            <section
              key={option.id}
              className={`overflow-hidden rounded-lg border border-forest-200 bg-white ${theme.frameBorder}`}
            >
              <div className={`border-b border-forest-100 px-6 py-5 ${theme.headerBg}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={`font-display text-xl font-bold ${theme.titleText}`}>
                    {option.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-forest-700 tabular-nums">
                    <span className="font-semibold text-forest-800">
                      {option.pros.filter((p) => !p.dismissed).length} pros
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-gold-800">
                      {option.cons.filter((c) => !c.dismissed).length} cons
                    </span>
                    {(starredPros > 0 || starredCons > 0) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{starredPros + starredCons} starred</span>
                      </>
                    )}
                  </div>
                </div>
                {option.tagline && (
                  <p className="mt-1 text-sm leading-relaxed text-forest-900/75">
                    {option.tagline}
                  </p>
                )}
              </div>

              <div className="grid divide-y divide-forest-200 md:grid-cols-2 md:divide-x md:divide-y-0">
                {/* Pros Column — Forest */}
                <div className="p-6">
                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-forest-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-forest-900 text-white">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                      <h4 className="font-display text-sm font-bold text-forest-900">
                        Pros & Upside
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingFor(
                          addingFor?.optionId === option.id && addingFor?.type === 'pros'
                            ? null
                            : { optionId: option.id, type: 'pros' }
                        )
                      }
                      className="text-xs font-semibold text-forest-700 hover:text-forest-900 whitespace-nowrap shrink-0"
                    >
                      + Add Pro
                    </button>
                  </div>

                  {addingFor?.optionId === option.id && addingFor?.type === 'pros' && (
                    <form
                      onSubmit={handleAddItem}
                      className="mb-4 space-y-2.5 rounded-md border border-forest-200 bg-forest-50 p-3"
                    >
                      <input
                        type="text"
                        required
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        placeholder="Advantage headline..."
                        className="w-full rounded border border-forest-200 bg-white px-2.5 py-1.5 text-xs text-forest-900 focus:border-forest-800 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newDetail}
                        onChange={(e) => setNewDetail(e.target.value)}
                        placeholder="Short explanation (optional)"
                        className="w-full rounded border border-forest-200 bg-white px-2.5 py-1.5 text-xs text-forest-900 focus:border-forest-800 focus:outline-none"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={newImpact}
                          onChange={(e) => setNewImpact(e.target.value as ImpactLevel)}
                          aria-label="Impact level"
                          className="rounded border border-forest-200 bg-white px-2 py-1 text-xs text-forest-900"
                        >
                          <option value="high">High impact</option>
                          <option value="medium">Medium impact</option>
                          <option value="low">Low impact</option>
                        </select>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAddingFor(null)}
                            className="rounded px-2.5 py-1 text-xs text-forest-700 hover:bg-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded bg-forest-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-forest-800"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <ul className="divide-y divide-forest-100">
                    {activePros.map((item) => (
                      <li
                        key={item.id}
                        className={`py-3.5 first:pt-0 last:pb-0 ${
                          item.dismissed ? 'opacity-45' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              item.dismissed ? 'line-through text-forest-700' : 'text-forest-900'
                            }`}
                          >
                            {item.text}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleItemFlag(option.id, 'pros', item.id, 'starred')}
                              aria-label={item.starred ? 'Unstar factor' : 'Star key factor'}
                              title={item.starred ? 'Unstar' : 'Mark as key factor'}
                              className={`rounded p-1 transition-colors ${
                                item.starred
                                  ? 'text-forest-700 hover:bg-forest-100'
                                  : 'text-forest-200 hover:bg-forest-100 hover:text-forest-700'
                              }`}
                            >
                              <Star
                                className="h-3.5 w-3.5"
                                fill={item.starred ? 'currentColor' : 'none'}
                              />
                            </button>
                            {item.userAdded ? (
                              <button
                                type="button"
                                onClick={() => removeCustomItem(option.id, 'pros', item.id)}
                                aria-label="Delete added item"
                                className="rounded p-1 text-forest-200 hover:bg-gold-50 hover:text-gold-800"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleItemFlag(option.id, 'pros', item.id, 'dismissed')
                                }
                                aria-label={item.dismissed ? 'Restore item' : 'Dismiss item'}
                                title={item.dismissed ? 'Restore' : 'Dismiss'}
                                className="rounded p-1 text-forest-200 hover:bg-forest-100 hover:text-forest-700"
                              >
                                <EyeOff className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-forest-900/75">
                          {item.detail}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-forest-700/80">
                          <span className={PRO_IMPACT_TEXT_CLASS[item.impact]}>
                            {IMPACT_LABEL[item.impact]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.timeframe}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cons Column — Gold */}
                <div className="bg-gold-50/35 p-6">
                  <div className="mb-4 flex items-center justify-between gap-2 border-b border-gold-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-gold-500 text-forest-950">
                        <Minus className="h-3.5 w-3.5" />
                      </span>
                      <h4 className="font-display text-sm font-bold text-gold-900">
                        Cons & Risks
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAddingFor(
                          addingFor?.optionId === option.id && addingFor?.type === 'cons'
                            ? null
                            : { optionId: option.id, type: 'cons' }
                        )
                      }
                      className="text-xs font-semibold text-gold-800 hover:text-gold-900 whitespace-nowrap shrink-0"
                    >
                      + Add Con
                    </button>
                  </div>

                  {addingFor?.optionId === option.id && addingFor?.type === 'cons' && (
                    <form
                      onSubmit={handleAddItem}
                      className="mb-4 space-y-2.5 rounded-md border border-gold-200 bg-white p-3"
                    >
                      <input
                        type="text"
                        required
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        placeholder="Risk or drawback headline..."
                        className="w-full rounded border border-gold-200 bg-white px-2.5 py-1.5 text-xs text-forest-900 focus:border-gold-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newDetail}
                        onChange={(e) => setNewDetail(e.target.value)}
                        placeholder="Short explanation (optional)"
                        className="w-full rounded border border-gold-200 bg-white px-2.5 py-1.5 text-xs text-forest-900 focus:border-gold-600 focus:outline-none"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={newImpact}
                          onChange={(e) => setNewImpact(e.target.value as ImpactLevel)}
                          aria-label="Impact level"
                          className="rounded border border-gold-200 bg-white px-2 py-1 text-xs text-forest-900"
                        >
                          <option value="high">High impact</option>
                          <option value="medium">Medium impact</option>
                          <option value="low">Low impact</option>
                        </select>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAddingFor(null)}
                            className="rounded px-2.5 py-1 text-xs text-gold-800 hover:bg-gold-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded bg-gold-500 px-2.5 py-1 text-xs font-semibold text-forest-950 hover:bg-gold-400"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <ul className="divide-y divide-gold-100">
                    {activeCons.map((item) => (
                      <li
                        key={item.id}
                        className={`py-3.5 first:pt-0 last:pb-0 ${
                          item.dismissed ? 'opacity-45' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              item.dismissed ? 'line-through text-gold-800' : 'text-forest-900'
                            }`}
                          >
                            {item.text}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleItemFlag(option.id, 'cons', item.id, 'starred')}
                              aria-label={item.starred ? 'Unstar factor' : 'Star key factor'}
                              title={item.starred ? 'Unstar' : 'Mark as key factor'}
                              className={`rounded p-1 transition-colors ${
                                item.starred
                                  ? 'text-gold-600 hover:bg-gold-100'
                                  : 'text-gold-200 hover:bg-gold-100 hover:text-gold-800'
                              }`}
                            >
                              <Star
                                className="h-3.5 w-3.5"
                                fill={item.starred ? 'currentColor' : 'none'}
                              />
                            </button>
                            {item.userAdded ? (
                              <button
                                type="button"
                                onClick={() => removeCustomItem(option.id, 'cons', item.id)}
                                aria-label="Delete added item"
                                className="rounded p-1 text-gold-200 hover:bg-gold-100 hover:text-gold-900"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleItemFlag(option.id, 'cons', item.id, 'dismissed')
                                }
                                aria-label={item.dismissed ? 'Restore item' : 'Dismiss item'}
                                title={item.dismissed ? 'Restore' : 'Dismiss'}
                                className="rounded p-1 text-gold-200 hover:bg-gold-100 hover:text-gold-800"
                              >
                                <EyeOff className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-forest-900/75">
                          {item.detail}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-gold-800/80">
                          <span className={CON_IMPACT_TEXT_CLASS[item.impact]}>
                            {IMPACT_LABEL[item.impact]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.timeframe}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
