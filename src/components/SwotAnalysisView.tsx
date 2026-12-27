import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DecisionAnalysis, SwotSet } from '../types/decision';
import { getOptionTheme } from '../utils/optionColors';

interface SwotAnalysisViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

type QuadrantKey = keyof SwotSet;

const QUADRANTS: Array<{
  key: QuadrantKey;
  title: string;
  subtitle: string;
  cellBg: string;
  titleClass: string;
  bulletClass: string;
  buttonClass: string;
  submitClass: string;
}> = [
  {
    key: 'strengths',
    title: 'Strengths',
    subtitle: 'Internal · Helpful advantages',
    cellBg: 'bg-forest-50/75',
    titleClass: 'text-forest-900',
    bulletClass: 'text-forest-700',
    buttonClass: 'border-forest-200 text-forest-900 hover:bg-forest-100',
    submitClass: 'bg-forest-900 text-white hover:bg-forest-800',
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    subtitle: 'Internal · Gaps & limitations',
    cellBg: 'bg-gold-50/75',
    titleClass: 'text-gold-900',
    bulletClass: 'text-gold-800',
    buttonClass: 'border-gold-200 text-gold-900 hover:bg-gold-100',
    submitClass: 'bg-gold-500 text-forest-950 hover:bg-gold-400',
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    subtitle: 'External · Upside & catalysts',
    cellBg: 'bg-white',
    titleClass: 'text-forest-900',
    bulletClass: 'text-forest-700',
    buttonClass: 'border-forest-200 text-forest-900 hover:bg-forest-50',
    submitClass: 'bg-forest-900 text-white hover:bg-forest-800',
  },
  {
    key: 'threats',
    title: 'Threats',
    subtitle: 'External · Risks & headwinds',
    cellBg: 'bg-white',
    titleClass: 'text-gold-900',
    bulletClass: 'text-gold-800',
    buttonClass: 'border-gold-200 text-gold-900 hover:bg-gold-50',
    submitClass: 'bg-gold-500 text-forest-950 hover:bg-gold-400',
  },
];

export const SwotAnalysisView: React.FC<SwotAnalysisViewProps> = ({
  analysis,
  onUpdateAnalysis,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    analysis.options[0]?.id || ''
  );
  const [addingQuadrant, setAddingQuadrant] = useState<QuadrantKey | null>(null);
  const [newPoint, setNewPoint] = useState('');

  const activeOption =
    analysis.options.find((o) => o.id === selectedOptionId) || analysis.options[0];

  if (!activeOption) return null;

  const handleAddPoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingQuadrant || !newPoint.trim()) return;

    const nextOptions = analysis.options.map((opt) => {
      if (opt.id !== activeOption.id) return opt;
      return {
        ...opt,
        swot: {
          ...opt.swot,
          [addingQuadrant]: [...opt.swot[addingQuadrant], newPoint.trim()],
        },
      };
    });

    onUpdateAnalysis({
      ...analysis,
      options: nextOptions,
      updatedAt: new Date().toISOString(),
    });

    setNewPoint('');
    setAddingQuadrant(null);
  };

  const handleRemovePoint = (quadrant: QuadrantKey, index: number) => {
    const nextOptions = analysis.options.map((opt) => {
      if (opt.id !== activeOption.id) return opt;
      return {
        ...opt,
        swot: {
          ...opt.swot,
          [quadrant]: opt.swot[quadrant].filter((_, i) => i !== index),
        },
      };
    });

    onUpdateAnalysis({
      ...analysis,
      options: nextOptions,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-forest-200 bg-white p-1">
          {analysis.options.map((opt, idx) => {
            const theme = getOptionTheme(idx);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedOptionId(opt.id);
                  setAddingQuadrant(null);
                }}
                className={`max-w-[220px] truncate rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeOption.id === opt.id
                    ? theme.activeTab
                    : 'text-forest-700 hover:bg-forest-50 hover:text-forest-900'
                }`}
              >
                {opt.name}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-forest-700">
          Navy = helpful factors · Sky blue = harmful factors
        </p>
      </div>

      {/* Unified Architectural Cross-Hair 2×2 Matrix */}
      <div className="overflow-hidden rounded-lg border border-forest-200 bg-white">
        <div className="grid grid-cols-2">
          <div className="h-1 bg-forest-900" />
          <div className="h-1 bg-gold-500" />
        </div>
        <div className="grid md:grid-cols-2">
          {QUADRANTS.map((q, qIdx) => {
            const items = activeOption.swot[q.key];
            const borderClasses = [
              'border-b border-forest-200 md:border-r',
              'border-b border-forest-200',
              'border-b border-forest-200 md:border-b-0 md:border-r',
              '',
            ][qIdx];
            return (
              <section key={q.key} className={`p-6 sm:p-8 ${q.cellBg} ${borderClasses}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className={`font-display text-lg font-bold ${q.titleClass}`}>
                      {q.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-forest-700/80">{q.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAddingQuadrant(addingQuadrant === q.key ? null : q.key)
                    }
                    className={`inline-flex items-center gap-1 rounded border bg-white px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${q.buttonClass}`}
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>

                {addingQuadrant === q.key && (
                  <form onSubmit={handleAddPoint} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      required
                      value={newPoint}
                      onChange={(e) => setNewPoint(e.target.value)}
                      placeholder={`Add ${q.title.toLowerCase().slice(0, -1)}...`}
                      className="flex-1 rounded border border-forest-200 bg-white px-3 py-1.5 text-xs text-forest-900 focus:border-forest-800 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className={`rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${q.submitClass}`}
                    >
                      Save
                    </button>
                  </form>
                )}

                <ul className="mt-5 space-y-3">
                  {items.map((point, idx) => (
                    <li
                      key={`${q.key}-${idx}`}
                      className="group flex items-start justify-between gap-2 text-sm leading-relaxed text-forest-900"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${q.bulletClass}`}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{point}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePoint(q.key, idx)}
                        aria-label="Remove item"
                        className="rounded p-1 text-forest-200 opacity-0 transition-opacity hover:bg-gold-100 hover:text-gold-900 group-hover:opacity-100 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                  {items.length === 0 && (
                    <li className="text-xs italic text-forest-700/70">
                      No entries in this quadrant yet.
                    </li>
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
