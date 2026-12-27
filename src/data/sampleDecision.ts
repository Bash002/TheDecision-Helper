import type { DecisionAnalysis } from '../types/decision';

export const SAMPLE_DECISION: DecisionAnalysis = {
  id: 'sample-startup-vs-corporate',
  title: 'Join Series A Startup vs. Stay in Current Role',
  prompt:
    'Should I leave my stable senior product role at a mid-size tech company to join a 18-person Series A startup as Head of Product for slightly lower base salary and 1.2% equity?',
  context: 'Value career acceleration and autonomy, but also planning to buy a home within 18 months.',
  horizon: 'long',
  summary:
    'This decision trades near-term compensation predictability and mortgage readiness for higher strategic ownership and asymmetric equity upside. The crux is whether your 18-month housing timeline can absorb startup runway and compensation risk.',
  preferredFramework: 'pros_cons',
  chosenOptionId: null,
  userNotes: '',
  createdAt: '2026-12-10T14:30:00.000Z',
  updatedAt: '2026-12-10T14:30:00.000Z',
  options: [
    {
      id: 'sample-opt-0',
      name: 'Join Series A Startup',
      tagline: 'Step into an executive-track product leadership role with meaningful equity and high ambiguity.',
      pros: [
        {
          id: 'sample-pro-0-0',
          text: 'Direct jump to Head of Product scope',
          detail: 'Owning roadmap, hiring, and board-level product strategy compresses 3–4 years of corporate ladder climbing into 18 months.',
          impact: 'high',
          timeframe: 'Immediate',
          starred: true,
        },
        {
          id: 'sample-pro-0-1',
          text: 'Meaningful 1.2% early equity stake',
          detail: 'If the company reaches a $150M+ exit or strong Series C valuation, the equity package can materially outpace corporate bonuses.',
          impact: 'high',
          timeframe: '3–5 years',
        },
        {
          id: 'sample-pro-0-2',
          text: 'Closer proximity to founders and customers',
          detail: 'Fewer approval layers allow rapid shipping cycles and clear attribution for business outcomes.',
          impact: 'medium',
          timeframe: 'Immediate',
        },
      ],
      cons: [
        {
          id: 'sample-con-0-0',
          text: 'Lower base pay complicates mortgage underwriting',
          detail: 'Lenders heavily discount unvested private equity and prefer 24 months of steady cash income, which could delay or shrink your home budget.',
          impact: 'high',
          timeframe: '6–18 months',
          starred: true,
        },
        {
          id: 'sample-con-0-1',
          text: 'Higher operational stress and blurred boundaries',
          detail: 'An 18-person team typically lacks dedicated analytics, ops, and research support, increasing evening and weekend workload.',
          impact: 'medium',
          timeframe: 'Immediate',
        },
        {
          id: 'sample-con-0-2',
          text: 'Runway and dilution risk before Series B',
          detail: 'If growth stalls before the next fundraising milestone, equity value can drop to zero alongside abrupt layoff risk.',
          impact: 'high',
          timeframe: '12–24 months',
        },
      ],
      swot: {
        strengths: [
          'Executive title and full ownership of product vision',
          'Lean team enables fast iteration without committee friction',
          '1.2% equity creates real long-term wealth upside',
        ],
        weaknesses: [
          'Immediate reduction in liquid cash compensation',
          'Thin internal support infrastructure (research, QA, ops)',
          'Steep learning curve with limited mentorship inside the org',
        ],
        opportunities: [
          'Build a standout leadership track record for future VP/CPO roles',
          'Expand network with top-tier venture investors and early operators',
          'Shape company culture and product standards from the ground up',
        ],
        threats: [
          'Tightening venture funding market could pressure Series B terms',
          'Home purchase timeline in 18 months may conflict with income dip',
          'Burnout if founder alignment breaks down under growth pressure',
        ],
      },
    },
    {
      id: 'sample-opt-1',
      name: 'Stay in Current Role',
      tagline: 'Preserve cash flow stability, predictable hours, and established credibility while reassessing.',
      pros: [
        {
          id: 'sample-pro-1-0',
          text: 'Strong financial footing for home purchase',
          detail: 'Consistent salary, annual bonus history, and vested stock keep debt-to-income ratios clean for mortgage pre-approval.',
          impact: 'high',
          timeframe: '6–18 months',
          starred: true,
        },
        {
          id: 'sample-pro-1-1',
          text: 'Established internal trust and work-life predictability',
          detail: 'Existing relationships and mature processes protect personal time while you plan major life milestones.',
          impact: 'medium',
          timeframe: 'Immediate',
        },
        {
          id: 'sample-pro-1-2',
          text: 'Optionality to wait for a stronger offer',
          detail: 'Staying keeps leverage in future negotiations rather than locking into a risky Series A bet prematurely.',
          impact: 'medium',
          timeframe: '3–12 months',
        },
      ],
      cons: [
        {
          id: 'sample-con-1-0',
          text: 'Slower progression toward executive scope',
          detail: 'Promotion paths at mid-size companies often depend on headcount openings rather than individual readiness.',
          impact: 'high',
          timeframe: '12–24 months',
        },
        {
          id: 'sample-con-1-1',
          text: 'Higher risk of skill plateau in mature processes',
          detail: 'Incremental feature optimization builds narrower instincts than zero-to-one product building.',
          impact: 'medium',
          timeframe: '6–18 months',
        },
      ],
      swot: {
        strengths: [
          'Predictable cash income and vested compensation stream',
          'Deep domain credibility and low execution uncertainty',
          'Sustainable schedule that supports personal planning',
        ],
        weaknesses: [
          'Limited strategic autonomy due to organizational layers',
          'Capped financial upside relative to early-stage equity',
          'Potentially slower resume velocity for top leadership roles',
        ],
        opportunities: [
          'Close on a home purchase smoothly within the 18-month window',
          'Negotiate an internal title bump or high-visibility AI initiative',
          'Re-enter the job market after securing housing stability',
        ],
        threats: [
          'Restructuring or silent career stagnation over the next 2 years',
          'Regret if the startup scales rapidly and you passed on the seat',
        ],
      },
    },
  ],
  criteria: [
    {
      id: 'sample-crit-0',
      name: 'Career Acceleration',
      description: 'Speed of growth in scope, leadership visibility, and strategic ownership.',
      weight: 5,
      assessments: [
        {
          optionId: 'sample-opt-0',
          summary: 'Immediate jump to Head of Product with direct board and founder exposure.',
          score: 9,
        },
        {
          optionId: 'sample-opt-1',
          summary: 'Incremental growth constrained by existing org chart and promotion cycles.',
          score: 5,
        },
      ],
    },
    {
      id: 'sample-crit-1',
      name: 'Mortgage Readiness',
      description: 'Predictability of cash income and underwriting strength over the next 18 months.',
      weight: 4,
      assessments: [
        {
          optionId: 'sample-opt-0',
          summary: 'Lower base pay and illiquid equity weaken borrowing power in the short term.',
          score: 4,
        },
        {
          optionId: 'sample-opt-1',
          summary: 'Clean 24-month income history and steady cash flow simplify loan approval.',
          score: 9,
        },
      ],
    },
    {
      id: 'sample-crit-2',
      name: 'Financial Upside (5-Yr)',
      description: 'Expected and asymmetric total wealth potential over a 5-year window.',
      weight: 3,
      assessments: [
        {
          optionId: 'sample-opt-0',
          summary: 'High variance: strong upside with 1.2% equity, but significant risk of $0 outcome.',
          score: 8,
        },
        {
          optionId: 'sample-opt-1',
          summary: 'Reliable compounding savings with modest upside ceiling.',
          score: 6,
        },
      ],
    },
    {
      id: 'sample-crit-3',
      name: 'Work-Life Sustainability',
      description: 'Weekly hour predictability and emotional bandwidth outside work.',
      weight: 3,
      assessments: [
        {
          optionId: 'sample-opt-0',
          summary: 'High intensity and constant context switching in an 18-person startup.',
          score: 4,
        },
        {
          optionId: 'sample-opt-1',
          summary: 'Established team boundaries and repeatable cadence.',
          score: 8,
        },
      ],
    },
    {
      id: 'sample-crit-4',
      name: 'Downside Reversibility',
      description: 'How easily you can recover or pivot if the choice does not work out.',
      weight: 4,
      assessments: [
        {
          optionId: 'sample-opt-0',
          summary: 'Even if the startup stalls, a Head of Product title remains marketable afterward.',
          score: 7,
        },
        {
          optionId: 'sample-opt-1',
          summary: 'Very high reversibility; you can restart a search at any point.',
          score: 9,
        },
      ],
    },
  ],
  blindSpots: [
    'Startup runway math: ask for exact cash burn, months of runway remaining, and liquidation preferences before valuing 1.2% equity.',
    'Mortgage lender rules: speak with a loan officer now to verify whether switching employers resets your bonus-income qualification clock.',
    'Title inflation vs. real scope: confirm you will have budget to hire a PM within 6 months rather than acting solely as an individual contributor.',
  ],
  clarifyingQuestions: [
    'If the startup runs out of cash in 18 months, would delaying the home purchase feel acceptable or deeply stressful?',
    'Could you negotiate a slightly higher base salary (or signing bonus) in exchange for 0.9–1.0% equity to protect mortgage eligibility?',
    'Have you validated product-market fit directly with two of the startup’s paying customers?',
  ],
  balancedRecommendation:
    'If securing your home within 18 months is non-negotiable, staying (or negotiating a higher-cash/lower-equity adjustment with the startup) protects your borrowing power. If housing timing is flexible by 1–2 years and the startup has 24+ months of verified runway, the Series A leadership leap offers hard-to-replicate career leverage.',
};

export const STARTER_PROMPTS = [
  {
    label: 'Career Move',
    prompt:
      'Should I accept a higher-paying fully remote job at a mid-size company or take a hybrid role at a fast-growing AI company with more mentorship?',
    options: ['Remote High-Pay Role', 'Hybrid High-Growth Role'],
    context: 'Prioritizing long-term learning, steady savings, and avoiding burnout.',
    horizon: 'long' as const,
  },
  {
    label: 'Major Purchase',
    prompt:
      'Should I buy an older single-family home that needs renovations or a newer townhome with lower maintenance and an HOA?',
    options: ['Older Single-Family Home', 'Newer Townhome'],
    context: 'Budget is firm, moderate DIY comfort, planning to stay 5–7 years.',
    horizon: 'long' as const,
  },
  {
    label: 'Product Strategy',
    prompt:
      'Should we launch our new SaaS product with a free tier to maximize word-of-mouth adoption or charge from day one with a 14-day trial?',
    options: ['Freemium + Paid Tiers', '14-Day Trial, Paid Only'],
    context: 'Bootstrapped team of 3, limited support bandwidth, strong B2B niche.',
    horizon: 'medium' as const,
  },
];
