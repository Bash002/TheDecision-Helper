import type { DecisionAnalysis } from '../types/decision';

export function calculateWeightedScores(analysis: DecisionAnalysis): Record<string, number> {
  const totalWeight = analysis.criteria.reduce((sum, c) => sum + Math.max(0, c.weight), 0);
  const scores: Record<string, number> = {};

  for (const opt of analysis.options) {
    if (totalWeight === 0) {
      scores[opt.id] = 0;
      continue;
    }
    let weightedSum = 0;
    for (const crit of analysis.criteria) {
      const cell = crit.assessments.find((a) => a.optionId === opt.id);
      const cellScore = cell ? cell.score : 5;
      weightedSum += cellScore * crit.weight;
    }
    scores[opt.id] = Number((weightedSum / totalWeight).toFixed(1));
  }

  return scores;
}

export function buildDecisionMarkdown(analysis: DecisionAnalysis): string {
  const scores = calculateWeightedScores(analysis);
  const lines: string[] = [];

  lines.push(`# ${analysis.title}`);
  lines.push('');
  lines.push(`**Decision Prompt:** ${analysis.prompt}`);
  if (analysis.context) {
    lines.push(`**Context & Priorities:** ${analysis.context}`);
  }
  lines.push(`**Time Horizon:** ${analysis.horizon}`);
  lines.push('');
  lines.push(`> ${analysis.summary}`);
  lines.push('');

  lines.push('## Weighted Comparison Matrix');
  lines.push('');
  const headerCols = ['Criterion', 'Weight', ...analysis.options.map((o) => o.name)];
  lines.push(`| ${headerCols.join(' | ')} |`);
  lines.push(`| ${headerCols.map(() => '---').join(' | ')} |`);

  for (const crit of analysis.criteria) {
    const row = [
      crit.name,
      `${crit.weight}/5`,
      ...analysis.options.map((opt) => {
        const cell = crit.assessments.find((a) => a.optionId === opt.id);
        return cell ? `${cell.score}/10 — ${cell.summary}` : '—';
      }),
    ];
    lines.push(`| ${row.join(' | ')} |`);
  }

  const totalRow = [
    '**Weighted Fit Score**',
    '—',
    ...analysis.options.map((o) => `**${scores[o.id]?.toFixed(1) ?? '0.0'}/10**`),
  ];
  lines.push(`| ${totalRow.join(' | ')} |`);
  lines.push('');

  lines.push('## Pros & Cons');
  lines.push('');
  for (const opt of analysis.options) {
    lines.push(`### ${opt.name}`);
    if (opt.tagline) lines.push(`*${opt.tagline}*`);
    lines.push('');
    lines.push('**Pros**');
    for (const pro of opt.pros.filter((p) => !p.dismissed)) {
      lines.push(`- [${pro.impact.toUpperCase()} · ${pro.timeframe}] **${pro.text}** — ${pro.detail}`);
    }
    lines.push('');
    lines.push('**Cons**');
    for (const con of opt.cons.filter((c) => !c.dismissed)) {
      lines.push(`- [${con.impact.toUpperCase()} · ${con.timeframe}] **${con.text}** — ${con.detail}`);
    }
    lines.push('');
  }

  lines.push('## SWOT Analysis');
  lines.push('');
  for (const opt of analysis.options) {
    lines.push(`### ${opt.name}`);
    lines.push('**Strengths:** ' + opt.swot.strengths.join('; '));
    lines.push('**Weaknesses:** ' + opt.swot.weaknesses.join('; '));
    lines.push('**Opportunities:** ' + opt.swot.opportunities.join('; '));
    lines.push('**Threats:** ' + opt.swot.threats.join('; '));
    lines.push('');
  }

  if (analysis.blindSpots.length > 0) {
    lines.push('## Blind Spots & Watch-Outs');
    for (const b of analysis.blindSpots) lines.push(`- ${b}`);
    lines.push('');
  }

  if (analysis.clarifyingQuestions.length > 0) {
    lines.push('## Clarifying Questions');
    for (const q of analysis.clarifyingQuestions) lines.push(`- ${q}`);
    lines.push('');
  }

  lines.push('## Synthesis');
  lines.push(analysis.balancedRecommendation);

  if (analysis.chosenOptionId || analysis.userNotes) {
    lines.push('');
    lines.push('## Your Decision Notes');
    const chosen = analysis.options.find((o) => o.id === analysis.chosenOptionId);
    if (chosen) lines.push(`**Selected Path:** ${chosen.name}`);
    if (analysis.userNotes) lines.push(analysis.userNotes);
  }

  return lines.join('\n');
}
