import React, { useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ComparisonCriterion, DecisionAnalysis } from '../types/decision';
import { calculateWeightedScores } from '../utils/exportMarkdown';
import { getOptionTheme } from '../utils/optionColors';

interface ComparisonTableViewProps {
  analysis: DecisionAnalysis;
  onUpdateAnalysis: (updated: DecisionAnalysis) => void;
}

function getScoreStyle(score: number): string {
  return score >= 7
    ? 'text-forest-900 bg-forest-100'
    : 'text-gold-900 bg-gold-100';
}

function getScoreBarStyle(score: number): string {
  return score >= 7 ? 'bg-forest-800' : 'bg-gold-500';
}

export const ComparisonTableView: React.FC<ComparisonTableViewProps> = ({
  analysis,
  onUpdateAnalysis,
}) => {
  const [showAddCriterion, setShowAddCriterion] = useState(false);
  const [newCritName, setNewCritName] = useState('');
  const [newCritDesc, setNewCritDesc] = useState('');
  const [newCritWeight, setNewCritWeight] = useState(3);
  const [newScores, setNewScores] = useState<Record<string, number>>({});

  const weightedScores = calculateWeightedScores(analysis);
  const topScore = Math.max(...Object.values(weightedScores), 0);

  const handleWeightChange = (criterionId: string, weight: number) => {
    const nextCriteria = analysis.criteria.map((c) =>
      c.id === criterionId ? { ...c, weight } : c
    );
    onUpdateAnalysis({
      ...analysis,
      criteria: nextCriteria,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleScoreChange = (criterionId: string, optionId: string, score: number) => {
    const nextCriteria = analysis.criteria.map((c) => {
      if (c.id !== criterionId) return c;
      return {
        ...c,
        assessments: c.assessments.map((a) =>
          a.optionId === optionId ? { ...a, score } : a
        ),
      };
    });
    onUpdateAnalysis({
      ...analysis,
      criteria: nextCriteria,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetEqualWeights = () => {
    const nextCriteria = analysis.criteria.map((c) => ({ ...c, weight: 3 }));
    onUpdateAnalysis({
      ...analysis,
      criteria: nextCriteria,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteCriterion = (criterionId: string) => {
    if (analysis.criteria.length <= 1) return;
    onUpdateAnalysis({
      ...analysis,
      criteria: analysis.criteria.filter((c) => c.id !== criterionId),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;

    const newCriterion: ComparisonCriterion = {
      id: `user-crit-${Date.now()}`,
      name: newCritName.trim(),
      description: newCritDesc.trim() || 'Custom user evaluation criterion.',
      weight: newCritWeight,
      assessments: analysis.options.map((opt) => ({
        optionId: opt.id,
        summary: 'Rated directly in your custom criteria row.',
        score: newScores[opt.id] ?? 5,
      })),
    };

    onUpdateAnalysis({
      ...analysis,
      criteria: [...analysis.criteria, newCriterion],
      updatedAt: new Date().toISOString(),
    });

    setNewCritName('');
    setNewCritDesc('');
    setNewCritWeight(3);
    setNewScores({});
    setShowAddCriterion(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-forest-700">
          Adjust importance weights (1–5) or any score. Scores 7–10 show Navy; below 7 show Sky blue.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetEqualWeights}
            className="inline-flex items-center gap-1.5 rounded border border-forest-200 bg-white px-3 py-1.5 text-xs font-medium text-forest-900 hover:bg-forest-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Equal Weights
          </button>
          <button
            type="button"
            onClick={() => setShowAddCriterion(!showAddCriterion)}
            className="inline-flex items-center gap-1.5 rounded bg-forest-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 text-gold-400" />
            Add Criterion
          </button>
        </div>
      </div>

      {showAddCriterion && (
        <form
          onSubmit={handleAddCriterion}
          className="rounded-lg border border-gold-200 bg-gold-50 p-5"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-forest-900">Criterion Name</label>
              <input
                type="text"
                required
                value={newCritName}
                onChange={(e) => setNewCritName(e.target.value)}
                placeholder="e.g., Learning Curve"
                className="mt-1.5 w-full rounded border border-gold-200 bg-white px-3 py-1.5 text-sm text-forest-900 focus:border-forest-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-900">Description</label>
              <input
                type="text"
                value={newCritDesc}
                onChange={(e) => setNewCritDesc(e.target.value)}
                placeholder="What does this measure?"
                className="mt-1.5 w-full rounded border border-gold-200 bg-white px-3 py-1.5 text-sm text-forest-900 focus:border-forest-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-900">Weight (1–5)</label>
              <select
                value={newCritWeight}
                onChange={(e) => setNewCritWeight(Number(e.target.value))}
                className="mt-1.5 w-full rounded border border-gold-200 bg-white px-3 py-1.5 text-sm text-forest-900 focus:border-forest-800 focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((w) => (
                  <option key={w} value={w}>
                    {w} / 5
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-3 border-t border-gold-200 pt-4 sm:grid-cols-4">
            {analysis.options.map((opt) => (
              <div key={opt.id}>
                <label className="block truncate text-xs font-medium text-forest-900">
                  {opt.name} (1–10)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={newScores[opt.id] ?? 5}
                  onChange={(e) =>
                    setNewScores({
                      ...newScores,
                      [opt.id]: Math.min(10, Math.max(1, Number(e.target.value) || 5)),
                    })
                  }
                  className="mt-1 w-full rounded border border-gold-200 bg-white px-2.5 py-1 font-mono text-sm tabular-nums text-forest-900"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddCriterion(false)}
              className="rounded px-3 py-1.5 text-xs font-medium text-gold-900 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-800"
            >
              Add to Table
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-lg border border-forest-200 border-t-2 border-t-forest-900 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-forest-200">
                <th className="w-[220px] bg-white px-5 py-4 text-xs font-bold text-forest-900">
                  Decision Criterion
                </th>
                <th className="w-[152px] bg-white px-4 py-4 text-xs font-bold text-forest-900">
                  Importance
                </th>
                {analysis.options.map((opt, idx) => {
                  const theme = getOptionTheme(idx);
                  return (
                    <th
                      key={opt.id}
                      className={`min-w-[210px] border-l border-forest-100 px-5 py-4 text-xs font-bold ${theme.tableHeaderBg}`}
                    >
                      {opt.name}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-100">
              {analysis.criteria.map((crit) => (
                <tr key={crit.id} className="group align-top transition-colors hover:bg-forest-50/35">
                  <td className="px-5 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-forest-900">{crit.name}</span>
                      {analysis.criteria.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCriterion(crit.id)}
                          aria-label={`Remove ${crit.name}`}
                          className="rounded p-1 text-forest-200 opacity-0 transition-opacity hover:bg-gold-50 hover:text-gold-800 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {crit.description && (
                      <p className="mt-1 text-xs leading-relaxed text-forest-700/80">
                        {crit.description}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <div
                      className="inline-flex items-center gap-0.5 rounded border border-forest-200 bg-forest-50 p-0.5"
                      role="group"
                      aria-label={`Weight for ${crit.name}`}
                    >
                      {[1, 2, 3, 4, 5].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => handleWeightChange(crit.id, w)}
                          className={`h-6 w-6 rounded font-mono text-xs tabular-nums transition-colors ${
                            crit.weight === w
                              ? 'bg-forest-900 font-semibold text-white'
                              : 'text-forest-700 hover:bg-white'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </td>

                  {analysis.options.map((opt) => {
                    const cell = crit.assessments.find((a) => a.optionId === opt.id);
                    const score = cell?.score ?? 5;
                    return (
                      <td key={opt.id} className="border-l border-forest-100 px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <label className="sr-only" htmlFor={`score-${crit.id}-${opt.id}`}>
                            Score for {opt.name} on {crit.name}
                          </label>
                          <select
                            id={`score-${crit.id}-${opt.id}`}
                            value={score}
                            onChange={(e) =>
                              handleScoreChange(crit.id, opt.id, Number(e.target.value))
                            }
                            className={`rounded px-2 py-0.5 font-mono text-xs font-semibold tabular-nums focus:outline-2 focus:outline-forest-800 ${getScoreStyle(
                              score
                            )}`}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <option key={n} value={n}>
                                {n}/10
                              </option>
                            ))}
                          </select>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-forest-100/70">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${getScoreBarStyle(score)}`}
                              style={{ width: `${score * 10}%` }}
                            />
                          </div>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-forest-900/75">
                          {cell?.summary || '—'}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-forest-200 bg-forest-50">
                <td className="px-5 py-4 text-sm font-bold text-forest-900" colSpan={2}>
                  Weighted Fit Score
                  <span className="ml-2 text-xs font-normal text-forest-700">
                    (out of 10.0)
                  </span>
                </td>
                {analysis.options.map((opt) => {
                  const score = weightedScores[opt.id] ?? 0;
                  const isLeader = score === topScore && topScore > 0;
                  return (
                    <td key={opt.id} className="border-l border-forest-200 px-5 py-4">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-mono text-xl font-bold tabular-nums ${
                            isLeader ? 'text-gold-800' : 'text-forest-900'
                          }`}
                        >
                          {score.toFixed(1)}
                        </span>
                        {isLeader && (
                          <span className="text-xs font-semibold text-gold-800">
                            Highest weighted fit
                          </span>
                        )}
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isLeader ? 'bg-gold-500' : 'bg-forest-700'
                          }`}
                          style={{ width: `${Math.min(100, score * 10)}%` }}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
