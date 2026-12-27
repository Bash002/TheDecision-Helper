import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  AnalyzeDecisionRequest,
  DecisionAnalysis,
  DecisionOption,
  FrameworkTab,
  ImpactLevel,
  RefineDecisionRequest,
  TimeHorizon,
} from './src/types/decision.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('Gemini API key is not configured on the server. Please check Settings > Secrets.'),
      { status: 500, code: 'MISSING_API_KEY' }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'A crisp 4 to 8 word title summarizing the decision.',
    },
    summary: {
      type: Type.STRING,
      description: 'A neutral 2-sentence framing of the core dilemma, stakes, and trade-offs.',
    },
    options: {
      type: Type.ARRAY,
      description: 'Between 2 and 4 concrete, mutually distinct paths or options to evaluate.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: 'Short, clear name of the option (2 to 6 words).',
          },
          tagline: {
            type: Type.STRING,
            description: 'One concise sentence summarizing what choosing this path entails.',
          },
          pros: {
            type: Type.ARRAY,
            description: '3 to 5 specific, non-generic advantages of this option.',
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: 'Concise headline of the advantage (5 to 10 words).' },
                detail: { type: Type.STRING, description: '1 to 2 sentences explaining why this matters concretely.' },
                impact: { type: Type.STRING, description: 'Must be exactly one of: high, medium, low' },
                timeframe: { type: Type.STRING, description: 'When the effect materializes, e.g. Immediate, 3–6 months, Long-term.' },
              },
              required: ['text', 'detail', 'impact', 'timeframe'],
            },
          },
          cons: {
            type: Type.ARRAY,
            description: '3 to 5 specific, honest disadvantages, costs, or risks of this option.',
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: 'Concise headline of the drawback (5 to 10 words).' },
                detail: { type: Type.STRING, description: '1 to 2 sentences explaining the concrete cost or risk.' },
                impact: { type: Type.STRING, description: 'Must be exactly one of: high, medium, low' },
                timeframe: { type: Type.STRING, description: 'When the effect materializes, e.g. Immediate, 3–6 months, Long-term.' },
              },
              required: ['text', 'detail', 'impact', 'timeframe'],
            },
          },
          swot: {
            type: Type.OBJECT,
            description: 'SWOT analysis tailored specifically to pursuing this option.',
            properties: {
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 internal strengths or built-in advantages of this option.',
              },
              weaknesses: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 internal limitations, gaps, or vulnerabilities of this option.',
              },
              opportunities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 external upside trends, doors opened, or second-order gains.',
              },
              threats: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 external risks, dependencies, or downside scenarios.',
              },
            },
            required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
          },
        },
        required: ['name', 'tagline', 'pros', 'cons', 'swot'],
      },
    },
    criteria: {
      type: Type.ARRAY,
      description: '5 to 6 essential comparison criteria for evaluating all options side by side.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Criterion name (2 to 4 words), e.g. Financial Upside, Execution Risk, Reversibility.' },
          description: { type: Type.STRING, description: 'Short explanation of what this criterion measures.' },
          weight: { type: Type.INTEGER, description: 'Suggested importance weight from 1 (low) to 5 (critical) based on user context.' },
          assessments: {
            type: Type.ARRAY,
            description: 'One assessment object per option in the exact same order as the options array.',
            items: {
              type: Type.OBJECT,
              properties: {
                optionIndex: { type: Type.INTEGER, description: '0-based index matching the option in the options array.' },
                summary: { type: Type.STRING, description: 'Concise 1-sentence evaluation of how this option performs on this criterion.' },
                score: { type: Type.INTEGER, description: 'Integer score from 1 (very poor) to 10 (exceptional) for this criterion.' },
              },
              required: ['optionIndex', 'summary', 'score'],
            },
          },
        },
        required: ['name', 'description', 'weight', 'assessments'],
      },
    },
    blindSpots: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 non-obvious assumptions, cognitive biases, or hidden second-order effects to watch out for.',
    },
    clarifyingQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 sharp questions the user should answer for themselves to break the tie.',
    },
    balancedRecommendation: {
      type: Type.STRING,
      description: 'A thoughtful 2 to 3 sentence synthesis explaining under which conditions each option makes the most sense, without being preachy.',
    },
  },
  required: [
    'title',
    'summary',
    'options',
    'criteria',
    'blindSpots',
    'clarifyingQuestions',
    'balancedRecommendation',
  ],
};

function normalizeImpact(raw: unknown): ImpactLevel {
  const val = String(raw || '').toLowerCase().trim();
  if (val === 'high' || val === 'medium' || val === 'low') {
    return val;
  }
  return 'medium';
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

interface RawModelResponse {
  title?: string;
  summary?: string;
  options?: Array<{
    name?: string;
    tagline?: string;
    pros?: Array<{ text?: string; detail?: string; impact?: string; timeframe?: string }>;
    cons?: Array<{ text?: string; detail?: string; impact?: string; timeframe?: string }>;
    swot?: {
      strengths?: string[];
      weaknesses?: string[];
      opportunities?: string[];
      threats?: string[];
    };
  }>;
  criteria?: Array<{
    name?: string;
    description?: string;
    weight?: number;
    assessments?: Array<{ optionIndex?: number; summary?: string; score?: number }>;
  }>;
  blindSpots?: string[];
  clarifyingQuestions?: string[];
  balancedRecommendation?: string;
}

function buildAnalysisFromModel(
  raw: RawModelResponse,
  meta: {
    id?: string;
    prompt: string;
    context: string;
    horizon: TimeHorizon;
    preferredFramework: FrameworkTab;
    userNotes?: string;
    chosenOptionId?: string | null;
    createdAt?: string;
  }
): DecisionAnalysis {
  const now = new Date().toISOString();
  const baseStamp = Date.now();
  const rawOptions = Array.isArray(raw.options) && raw.options.length > 0 ? raw.options.slice(0, 4) : [];

  const options: DecisionOption[] = rawOptions.map((opt, idx) => {
    const optId = `opt-${idx}-${baseStamp}`;
    return {
      id: optId,
      name: String(opt.name || `Option ${idx + 1}`).trim(),
      tagline: String(opt.tagline || '').trim(),
      pros: (Array.isArray(opt.pros) ? opt.pros : []).map((p, pIdx) => ({
        id: `${optId}-pro-${pIdx}`,
        text: String(p.text || '').trim(),
        detail: String(p.detail || '').trim(),
        impact: normalizeImpact(p.impact),
        timeframe: String(p.timeframe || 'Medium-term').trim(),
      })),
      cons: (Array.isArray(opt.cons) ? opt.cons : []).map((c, cIdx) => ({
        id: `${optId}-con-${cIdx}`,
        text: String(c.text || '').trim(),
        detail: String(c.detail || '').trim(),
        impact: normalizeImpact(c.impact),
        timeframe: String(c.timeframe || 'Medium-term').trim(),
      })),
      swot: {
        strengths: (opt.swot?.strengths || []).map((s) => String(s).trim()).filter(Boolean),
        weaknesses: (opt.swot?.weaknesses || []).map((s) => String(s).trim()).filter(Boolean),
        opportunities: (opt.swot?.opportunities || []).map((s) => String(s).trim()).filter(Boolean),
        threats: (opt.swot?.threats || []).map((s) => String(s).trim()).filter(Boolean),
      },
    };
  });

  const rawCriteria = Array.isArray(raw.criteria) ? raw.criteria : [];
  const criteria = rawCriteria.map((crit, cIdx) => {
    const rawAssessments = Array.isArray(crit.assessments) ? crit.assessments : [];
    const assessments = options.map((opt, optIdx) => {
      const matched =
        rawAssessments.find((a) => a.optionIndex === optIdx) || rawAssessments[optIdx];
      return {
        optionId: opt.id,
        summary: String(matched?.summary || 'No assessment provided.').trim(),
        score: clampInt(matched?.score, 1, 10, 5),
      };
    });

    return {
      id: `crit-${cIdx}-${baseStamp}`,
      name: String(crit.name || `Criterion ${cIdx + 1}`).trim(),
      description: String(crit.description || '').trim(),
      weight: clampInt(crit.weight, 1, 5, 3),
      assessments,
    };
  });

  return {
    id: meta.id || `dec-${baseStamp}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(raw.title || 'Decision Analysis').trim(),
    prompt: meta.prompt,
    context: meta.context,
    horizon: meta.horizon,
    summary: String(raw.summary || '').trim(),
    options,
    criteria,
    blindSpots: (Array.isArray(raw.blindSpots) ? raw.blindSpots : [])
      .map((s) => String(s).trim())
      .filter(Boolean),
    clarifyingQuestions: (Array.isArray(raw.clarifyingQuestions) ? raw.clarifyingQuestions : [])
      .map((s) => String(s).trim())
      .filter(Boolean),
    balancedRecommendation: String(raw.balancedRecommendation || '').trim(),
    preferredFramework: meta.preferredFramework,
    userNotes: meta.userNotes ?? '',
    chosenOptionId: meta.chosenOptionId ?? null,
    createdAt: meta.createdAt || now,
    updatedAt: now,
  };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string
): Promise<RawModelResponse> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: analysisResponseSchema,
        },
      });
      const text = (response.text || '').trim();
      if (!text) {
        throw new Error('Model returned an empty response.');
      }
      return JSON.parse(text) as RawModelResponse;
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number; message?: string };
      const status = errObj?.status;
      // Do not retry client / auth / quota errors
      if (status === 400 || status === 401 || status === 403 || status === 404 || status === 429) {
        throw err;
      }
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string; code: string } {
  const errObj = err as { status?: number; message?: string; code?: string };
  const msg = errObj?.message || 'An unexpected error occurred while analyzing the decision.';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      message: 'API key error or permission denied. Please verify your Gemini API key in Settings > Secrets.',
    };
  }
  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Gemini API quota or rate limit reached. Please wait a moment or check your billing quota in Settings > Secrets.',
    };
  }
  if (status === 404 || msg.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'The requested Gemini model could not be found or is unavailable.',
    };
  }
  return {
    status,
    code: errObj?.code || 'ANALYSIS_FAILED',
    message: msg,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/decisions/analyze', async (req, res) => {
    try {
      const body = req.body as AnalyzeDecisionRequest;
      const prompt = String(body?.prompt || '').trim();
      if (!prompt || prompt.length < 5) {
        res.status(400).json({
          error: 'Please describe the decision you need to make (at least a few words).',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const providedOptions = Array.isArray(body?.options)
        ? body.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 4)
        : [];
      const context = String(body?.context || '').trim();
      const horizon: TimeHorizon =
        body?.horizon === 'short' || body?.horizon === 'medium' || body?.horizon === 'long'
          ? body.horizon
          : 'medium';
      const preferredFramework: FrameworkTab =
        body?.preferredFramework === 'pros_cons' ||
        body?.preferredFramework === 'comparison' ||
        body?.preferredFramework === 'swot'
          ? body.preferredFramework
          : 'pros_cons';

      const horizonLabel =
        horizon === 'short'
          ? 'Short-term (days to 3 months)'
          : horizon === 'long'
          ? 'Long-term (1 to 5+ years)'
          : 'Medium-term (3 to 12 months)';

      const systemInstruction = `You are The Decision-Helper, an objective, sharp, pragmatic decision strategist.
Your job is to dissect real-world decisions without bias, fluff, or cheerleading.
Rules:
1. If the user supplied explicit options, analyze those exact options (plus a compelling status-quo or hybrid option only if only 1 option was given). If no options were supplied, infer the 2 to 3 most realistic, distinct paths (including "Wait / Status Quo" when genuinely relevant).
2. Make every Pro, Con, Comparison cell, and SWOT point concrete, specific to the user's situation, and non-repetitive across frameworks.
3. Score comparison criteria honestly on a 1–10 integer scale so clear trade-offs emerge (avoid giving every option 7s and 8s).
4. Ensure each criterion's assessments array has one entry per option with matching optionIndex (0, 1, ...).
5. Keep language clear, human, and concise.`;

      const userPrompt = [
        `Decision to evaluate: ${prompt}`,
        providedOptions.length > 0
          ? `Options specified by user:\n${providedOptions.map((o, i) => `${i + 1}. ${o}`).join('\n')}`
          : 'Options: Please identify the 2 to 3 strongest distinct paths to compare.',
        context ? `Priorities, constraints, or personal context: ${context}` : '',
        `Time horizon: ${horizonLabel}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getGeminiClient();
      const parsed = await generateWithRetry(ai, userPrompt, systemInstruction);
      const analysis = buildAnalysisFromModel(parsed, {
        prompt,
        context,
        horizon,
        preferredFramework,
      });

      res.json({ analysis });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  app.post('/api/decisions/refine', async (req, res) => {
    try {
      const body = req.body as RefineDecisionRequest;
      const current = body?.currentAnalysis;
      const instruction = String(body?.refinementInstruction || '').trim();

      if (!current || !current.prompt || !instruction) {
        res.status(400).json({
          error: 'Please provide both the current decision analysis and a refinement instruction.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      const systemInstruction = `You are The Decision-Helper, an objective decision strategist refining an existing decision analysis based on new constraints, questions, or perspectives from the user.
Preserve the core decision context while thoroughly updating the options, pros, cons, comparison criteria/scores, SWOT quadrants, blind spots, and balanced recommendation to reflect the new input.
Ensure every criterion's assessments array has one entry per option with matching optionIndex (0, 1, ...).`;

      const condensedCurrent = {
        title: current.title,
        prompt: current.prompt,
        context: current.context,
        horizon: current.horizon,
        options: current.options.map((o) => ({
          name: o.name,
          tagline: o.tagline,
          pros: o.pros.map((p) => p.text),
          cons: o.cons.map((c) => c.text),
        })),
        criteria: current.criteria.map((c) => ({
          name: c.name,
          weight: c.weight,
        })),
      };

      const userPrompt = [
        `Original decision: ${current.prompt}`,
        current.context ? `Original context: ${current.context}` : '',
        `Current analysis summary:\n${JSON.stringify(condensedCurrent, null, 2)}`,
        `User's new refinement / constraint / question: ${instruction}`,
        'Produce a fully updated, cohesive decision analysis incorporating this refinement.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getGeminiClient();
      const parsed = await generateWithRetry(ai, userPrompt, systemInstruction);
      const updated = buildAnalysisFromModel(parsed, {
        id: current.id,
        prompt: current.prompt,
        context: current.context ? `${current.context}\nRefinement: ${instruction}` : instruction,
        horizon: current.horizon,
        preferredFramework: current.preferredFramework,
        userNotes: current.userNotes,
        chosenOptionId: null,
        createdAt: current.createdAt,
      });

      res.json({ analysis: updated });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Decision-Helper server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
