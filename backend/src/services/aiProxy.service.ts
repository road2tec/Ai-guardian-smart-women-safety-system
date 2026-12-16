import { getEnv } from '../config/env';
import { logger } from '../config/logger';
import { RiskAssessmentModel } from '../models';
import type { AssessRiskInput, AssistantChatInput } from '../validators/ai.validator';

export interface PublicRiskAssessment {
  id: string;
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH';
  factors: { name: string; impact: 'low' | 'moderate' | 'high'; description: string }[];
  recommendations: string[];
  uncertainty: string;
  modelVersion: string;
  createdAt: string;
}

export interface AssistantChatResult {
  reply: string;
  suggestSos: boolean;
  quickActions: string[];
}

interface FastApiRiskResponse {
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH';
  factors: { name: string; impact: 'low' | 'moderate' | 'high'; description: string }[];
  recommendations: string[];
  uncertainty: string;
  model_version: string;
}

interface FastApiChatResponse {
  reply: string;
  suggest_sos: boolean;
  quick_actions: string[];
}

function fallbackRiskAssessment(input: AssessRiskInput): FastApiRiskResponse {
  let score = 15;
  const factors: FastApiRiskResponse['factors'] = [];
  const recommendations: string[] = [];

  if (input.localHour >= 22 || input.localHour < 5) {
    score += 32;
    factors.push({
      name: 'Late night hours',
      impact: 'high',
      description: `Transit at ${String(input.localHour).padStart(2, '0')}:00 has lower visibility.`,
    });
    recommendations.push('Use well-lit main roads and enable a Safe Journey timer.');
  } else {
    factors.push({
      name: 'Time of day',
      impact: input.localHour >= 19 ? 'moderate' : 'low',
      description: `Assessed for ${String(input.localHour).padStart(2, '0')}:00 local time.`,
    });
  }

  if (input.isSolo) {
    score += 20;
    factors.push({
      name: 'Travelling solo',
      impact: 'moderate',
      description: 'Solo travel benefits from sharing live location with a trusted contact.',
    });
    recommendations.push('Share consent-based live location with a trusted contact.');
  }

  const level: 'LOW' | 'MODERATE' | 'HIGH' =
    score >= 65 ? 'HIGH' : score >= 35 ? 'MODERATE' : 'LOW';

  if (recommendations.length === 0) {
    recommendations.push('Keep Emergency SOS easily accessible.');
  }

  return {
    score: Math.min(100, score),
    level,
    factors,
    recommendations,
    uncertainty: 'Deterministic fallback rules used because AI microservice was unreachable.',
    model_version: 'node-fallback-v1.0',
  };
}

function fallbackChatReply(input: AssistantChatInput): FastApiChatResponse {
  const lower = input.message.toLowerCase();
  const distress = ['follow', 'danger', 'help', 'scared', 'unsafe', 'attack', 'harass'].some(k =>
    lower.includes(k),
  );
  const helpline = input.countryCode === 'US' || input.countryCode === 'CA' ? '911' : input.countryCode === 'GB' ? '999' : '112';

  if (distress) {
    return {
      reply: `If you are in immediate danger, tap Emergency SOS or call ${helpline} right now. Move toward a well-lit public place and share your live location with a trusted contact.`,
      suggest_sos: true,
      quick_actions: [`Call ${helpline}`, 'Share Live Location'],
    };
  }
  return {
    reply: `AI guidance only: stay on well-lit routes, start a Safe Journey timer, and keep Emergency SOS (${helpline}) one tap away.`,
    suggest_sos: false,
    quick_actions: ['Start Safe Journey', 'Check Risk Score'],
  };
}

export async function assessRiskForUser(
  userId: string,
  input: AssessRiskInput,
): Promise<PublicRiskAssessment> {
  const env = getEnv();
  let engineResult: FastApiRiskResponse;

  try {
    const res = await fetch(`${env.AI_ENGINE_URL}/risk/assess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lat: input.lat,
        lng: input.lng,
        local_hour: input.localHour,
        is_solo: input.isSolo,
        context: input.context ?? null,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      throw new Error(`AI engine returned ${res.status}`);
    }
    engineResult = (await res.json()) as FastApiRiskResponse;
  } catch (err) {
    logger.warn({ err }, 'AI engine unreachable; using deterministic fallback risk assessment');
    engineResult = fallbackRiskAssessment(input);
  }

  const saved = await RiskAssessmentModel.create({
    userId,
    score: engineResult.score,
    level: engineResult.level.toLowerCase() as 'low' | 'moderate' | 'high',
    signals: engineResult.factors.map(f => ({
      name: f.name,
      weight: f.impact === 'high' ? 0.5 : f.impact === 'moderate' ? 0.3 : 0.1,
      value: f.impact,
      reason: f.description,
    })),
    explanation: engineResult.factors.map(f => f.description).join(' '),
    recommendedActions: engineResult.recommendations,
    uncertainty: engineResult.uncertainty,
    source: 'rules',
  });

  return {
    id: saved._id.toString(),
    score: engineResult.score,
    level: engineResult.level,
    factors: engineResult.factors,
    recommendations: engineResult.recommendations,
    uncertainty: engineResult.uncertainty,
    modelVersion: engineResult.model_version,
    createdAt: saved.createdAt.toISOString(),
  };
}

export async function chatWithSafetyAssistant(
  input: AssistantChatInput,
): Promise<AssistantChatResult> {
  const env = getEnv();
  try {
    const res = await fetch(`${env.AI_ENGINE_URL}/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: input.message,
        history: input.history,
        country_code: input.countryCode,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      throw new Error(`AI engine returned ${res.status}`);
    }
    const data = (await res.json()) as FastApiChatResponse;
    return {
      reply: data.reply,
      suggestSos: data.suggest_sos,
      quickActions: data.quick_actions,
    };
  } catch (err) {
    logger.warn({ err }, 'AI engine unreachable; using deterministic fallback safety assistant');
    const fb = fallbackChatReply(input);
    return {
      reply: fb.reply,
      suggestSos: fb.suggest_sos,
      quickActions: fb.quick_actions,
    };
  }
}
