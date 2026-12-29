/**
 * Default-OFF, strictly opt-in Affect Signal authoring/expression-check advisory
 * contract for network-awai/app-itonami-bunsho (codex:AWAI-4619-bunsho).
 *
 * Aligned with cloud-itonami/itonami ADR-0037 (AWAI-4618 / AWAI-4619, parent AWAI-4617).
 * Hume AI is a taxonomy reference only: zero Hume SaaS calls, zero GFTD lg_hume
 * dependency, zero Hermes dependency, zero network egress (ADR-2608130100).
 *
 * Epistemic & ADR-0093 invariants:
 * - Default OFF (enabled: false); requires explicit opt-in and complete KOTOBA-164 consent.
 * - Digest-only output: SHA-256 content digest + documentRefId only; zero raw document body or PII.
 * - Observed measurements are distinct from hypothesis emotion estimates;
 *   forensicTruthClaimForbidden=true and requiresHumanInterpretation=true always.
 * - EU AI Act Article 5(1)(f) prohibited contexts fail closed.
 * - Proposal-only and non-blocking: never mutates authority or blocks editing/saving/publishing.
 */

import { createHash } from "node:crypto";

export const BUNSHO_AFFECT_SCOPE = "codex:AWAI-4619-bunsho" as const;
export const BUNSHO_AFFECT_LINEAR = "AWAI-4619" as const;
export const BUNSHO_AFFECT_PARENT_LINEAR = "AWAI-4617" as const;
export const BUNSHO_AFFECT_ADR = "ADR-0037" as const;
export const BUNSHO_AFFECT_TAXONOMY_REFERENCE =
  "Cowen & Keltner / GoEmotions (Apache-2.0) / Hume docs reference only" as const;
export const DEFAULT_MAX_AGE_MS = 30 * 60 * 1000;

export type BunshoAffectModality = "text" | "audio" | "image" | "video" | "multimodal";
export type BunshoAffectPerspective = "expressed" | "perceived-hypothesis";

export const BUNSHO_AFFECT_ALLOWED_CONTEXTS = [
  "authoring-expression-check",
  "self-communication-aid",
] as const;
export type BunshoAffectAllowedContext = (typeof BUNSHO_AFFECT_ALLOWED_CONTEXTS)[number];

export const BUNSHO_AFFECT_PROHIBITED_CONTEXTS = [
  "workplace-monitoring",
  "education-monitoring",
  "forensic-lie-detection",
  "credit-or-reward-scoring",
] as const;
export type BunshoAffectProhibitedContext = (typeof BUNSHO_AFFECT_PROHIBITED_CONTEXTS)[number];

export type BunshoAffectContext = BunshoAffectAllowedContext | BunshoAffectProhibitedContext;

export interface BunshoAffectConsentScope {
  readonly reversible: boolean;
  readonly externalTransmission: boolean;
  readonly piiIncluded: boolean;
  readonly impactScope: string;
}

export interface BunshoAffectAdvisoryConfig {
  readonly enabled: boolean;
  readonly context?: BunshoAffectContext | string;
  readonly consentScope?: BunshoAffectConsentScope | null;
  readonly modelId?: string;
  readonly perspective?: BunshoAffectPerspective;
  readonly live?: boolean;
  readonly maxAgeMs?: number;
}

export const DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG: Readonly<BunshoAffectAdvisoryConfig> = Object.freeze({
  enabled: false,
  context: "authoring-expression-check",
  consentScope: null,
  perspective: "expressed",
  live: false,
  maxAgeMs: DEFAULT_MAX_AGE_MS,
});

export const BUNSHO_AFFECT_FAIL_CODES = [
  "OPT_IN_DISABLED",
  "UNKNOWN_MODEL",
  "LICENSE_GATE_FAILED",
  "CONTEXT_PROHIBITED",
  "CONTEXT_NOT_PERMITTED",
  "CONSENT_REQUIRED",
  "SECRET_OR_PII_FORBIDDEN",
  "RAW_CONTENT_FORBIDDEN",
  "OBSERVED_HYPOTHESIS_CONFLATION",
  "FORENSIC_TRUTH_CLAIM_FORBIDDEN",
  "INVALID_BOUNDS",
] as const;
export type BunshoAffectFailCode = (typeof BUNSHO_AFFECT_FAIL_CODES)[number];

export class BunshoAffectGateError extends Error {
  readonly code: BunshoAffectFailCode;

  constructor(code: BunshoAffectFailCode, message: string) {
    super(message);
    this.name = "BunshoAffectGateError";
    this.code = code;
  }
}

export interface BunshoAffectModelProfile {
  readonly modelId: string;
  readonly displayName: string;
  readonly modality: BunshoAffectModality;
  readonly license: string;
  readonly commercialAllowed: boolean;
  readonly licenseGatePassed: boolean;
  readonly attributionRequired: boolean;
  readonly egressRequired: boolean;
  readonly notes: string;
}

export const BUNSHO_AFFECT_ALLOWED_MODEL_IDS = [
  "murakumo:qwen4-35b-a3b",
  "qwen:qwen2.5-omni-7b",
  "openbmb:minicpm-o-2.6",
  "openbmb:minicpm-o-4.5",
  "samlowe:roberta-base-go_emotions",
] as const;

export const BUNSHO_AFFECT_BLOCKED_MODEL_IDS = [
  "hume:expression-measurement-api",
  "gftd:lg-hume-oka-student",
  "ids-cv:wrime",
  "qwen:qwen2.5-omni-3b",
  "audeering:opensmile-egemaps",
  "audeering:wav2vec2-msp-dim",
  "usc:libreface",
  "py-feat:detector-v2",
  "funaudio:emotion2vec-plus",
  "humanmllm:r1-omni",
  "affectgpt:qwen2.5-7b",
] as const;

export const BUNSHO_AFFECT_MODEL_REGISTRY: readonly BunshoAffectModelProfile[] = Object.freeze([
  Object.freeze({
    modelId: "murakumo:qwen4-35b-a3b",
    displayName: "Murakumo Qwen4 35B A3B",
    modality: "text",
    license: "local-fleet (owned inference, no external API)",
    commercialAllowed: true,
    licenseGatePassed: true,
    attributionRequired: false,
    egressRequired: false,
    notes: "Local owned-fleet multilingual text authoring expression check, zero external egress.",
  }),
  Object.freeze({
    modelId: "qwen:qwen2.5-omni-7b",
    displayName: "Qwen2.5-Omni 7B",
    modality: "multimodal",
    license: "Apache-2.0",
    commercialAllowed: true,
    licenseGatePassed: true,
    attributionRequired: false,
    egressRequired: false,
    notes: "Commercial-safe 7B multimodal model under Apache-2.0.",
  }),
  Object.freeze({
    modelId: "openbmb:minicpm-o-2.6",
    displayName: "MiniCPM-o 2.6",
    modality: "multimodal",
    license: "Apache-2.0",
    commercialAllowed: true,
    licenseGatePassed: true,
    attributionRequired: false,
    egressRequired: false,
    notes: "Commercial-safe multimodal model under Apache-2.0.",
  }),
  Object.freeze({
    modelId: "openbmb:minicpm-o-4.5",
    displayName: "MiniCPM-o 4.5",
    modality: "multimodal",
    license: "Apache-2.0",
    commercialAllowed: true,
    licenseGatePassed: true,
    attributionRequired: false,
    egressRequired: false,
    notes: "Commercial-safe multimodal model under Apache-2.0.",
  }),
  Object.freeze({
    modelId: "samlowe:roberta-base-go_emotions",
    displayName: "RoBERTa base GoEmotions",
    modality: "text",
    license: "MIT",
    commercialAllowed: true,
    licenseGatePassed: true,
    attributionRequired: false,
    egressRequired: false,
    notes: "English multi-label text model; MIT code with GoEmotions Apache-2.0 provenance note.",
  }),
  Object.freeze({
    modelId: "hume:expression-measurement-api",
    displayName: "Hume Expression Measurement API",
    modality: "multimodal",
    license: "proprietary SaaS (owner directive excluded)",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: true,
    notes: "Taxonomy reference only. Zero Hume SaaS API calls.",
  }),
  Object.freeze({
    modelId: "gftd:lg-hume-oka-student",
    displayName: "GFTD lg_hume Oka student",
    modality: "audio",
    license: "GFTD boundary + Hume sunset 2026-06-14",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: true,
    notes: "Excluded by the GFTD boundary and Hume model sunset.",
  }),
  Object.freeze({
    modelId: "ids-cv:wrime",
    displayName: "WRIME",
    modality: "text",
    license: "CC BY-NC-ND 4.0",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Non-commercial, no derivatives. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "qwen:qwen2.5-omni-3b",
    displayName: "Qwen2.5-Omni 3B",
    modality: "multimodal",
    license: "Qwen Research License (non-commercial)",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "3B variant is research-only / non-commercial. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "audeering:opensmile-egemaps",
    displayName: "openSMILE eGeMAPS",
    modality: "audio",
    license: "audEERING proprietary NC license",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Proprietary non-commercial license. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "audeering:wav2vec2-msp-dim",
    displayName: "wav2vec2 MSP-DIM",
    modality: "audio",
    license: "CC BY-NC-SA 4.0",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Non-commercial share-alike. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "usc:libreface",
    displayName: "LibreFace",
    modality: "image",
    license: "USC Research License",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Research-only license. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "py-feat:detector-v2",
    displayName: "Py-Feat detector v2",
    modality: "image",
    license: "CC BY-NC 4.0 (pretrained weights)",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Non-commercial pretrained weights. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "funaudio:emotion2vec-plus",
    displayName: "emotion2vec+",
    modality: "audio",
    license: "FunASR custom model license",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Unverified commercial clearance. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "humanmllm:r1-omni",
    displayName: "R1-Omni",
    modality: "multimodal",
    license: "non-commercial / unverified research weights",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Research-only / unverified weights. Blocked fail-closed.",
  }),
  Object.freeze({
    modelId: "affectgpt:qwen2.5-7b",
    displayName: "AffectGPT Qwen2.5-7B",
    modality: "multimodal",
    license: "non-commercial / research checkpoint",
    commercialAllowed: false,
    licenseGatePassed: false,
    attributionRequired: false,
    egressRequired: false,
    notes: "Research-only checkpoint. Blocked fail-closed.",
  }),
]);

const MODEL_BY_ID = new Map<string, BunshoAffectModelProfile>(
  BUNSHO_AFFECT_MODEL_REGISTRY.map((profile) => [profile.modelId, profile]),
);

export interface BunshoAffectLicenseCheck {
  readonly modelId: string;
  readonly known: boolean;
  readonly licenseGatePassed: boolean;
  readonly commercialAllowed: boolean;
  readonly attributionRequired: boolean;
  readonly reason: string;
}

export function checkBunshoAffectModelLicense(modelId: string): BunshoAffectLicenseCheck {
  const profile = MODEL_BY_ID.get(modelId);
  if (!profile) {
    return Object.freeze({
      modelId,
      known: false,
      licenseGatePassed: false,
      commercialAllowed: false,
      attributionRequired: false,
      reason: "unknown model id fails closed",
    });
  }
  return Object.freeze({
    modelId,
    known: true,
    licenseGatePassed: profile.licenseGatePassed,
    commercialAllowed: profile.commercialAllowed,
    attributionRequired: profile.attributionRequired,
    reason: profile.licenseGatePassed
      ? "commercial-safe non-Hume model on the allowlist"
      : "blocked by license gate (non-commercial, unverified, or owner-excluded)",
  });
}

export const SEMANTIC_SPACE_DIMENSIONS = Object.freeze([
  "admiration",
  "amusement",
  "anger",
  "annoyance",
  "approval",
  "caring",
  "confusion",
  "curiosity",
  "desire",
  "disappointment",
  "disapproval",
  "disgust",
  "embarrassment",
  "excitement",
  "fear",
  "gratitude",
  "grief",
  "joy",
  "love",
  "nervousness",
  "optimism",
  "pride",
  "realization",
  "relief",
  "remorse",
  "sadness",
  "surprise",
  "neutral",
] as const);

const DIMENSION_IDS = new Set<string>(SEMANTIC_SPACE_DIMENSIONS);

const DIGEST_RE = /^(?:sha256:)?[0-9a-f]{64}$/i;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_INSTANT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;

const RAW_CONTENT_KEYS = new Set<string>([
  "rawBody",
  "rawText",
  "documentBody",
  "body",
  "bodyJson",
  "bodyText",
  "content",
  "plaintext",
  "rawAudio",
  "rawMedia",
  "messageBody",
  "faceFrames",
  "frameData",
  "transcript",
]);

const FORBIDDEN_CREDENTIAL_KEYS = new Set<string>([
  "privatekey",
  "private_key",
  "passphrase",
  "secret",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "authorization",
  "cookie",
]);

const SECRET_PATTERNS: readonly RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\blin_api_[A-Za-z0-9_]{16,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /-----BEGIN (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:token|api_key|password|secret)\s*[:=]\s*[^\s,;]{4,}/i,
  /\bbearer\s+[A-Za-z0-9._-]{12,}/i,
];

const CONTACT_PII_RE = /[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d[\d\s().-]{8,}\d/;

function containsRawContentKey(value: unknown, seen = new Set<object>()): boolean {
  if (value === null || typeof value !== "object") return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    return value.some((item) => containsRawContentKey(item, seen));
  }
  const record = value as Record<string, unknown>;
  for (const [key, entry] of Object.entries(record)) {
    if (RAW_CONTENT_KEYS.has(key)) return true;
    if (containsRawContentKey(entry, seen)) return true;
  }
  return false;
}

function stringHasSecretOrPii(value: string): boolean {
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(value)) return true;
  }
  if (DIGEST_RE.test(value) || ISO_DATE_RE.test(value) || ISO_INSTANT_RE.test(value)) return false;
  return CONTACT_PII_RE.test(value);
}

function containsSecretOrPii(value: unknown, seen = new Set<object>()): boolean {
  if (typeof value === "string") return stringHasSecretOrPii(value);
  if (value === null || typeof value !== "object") return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    return value.some((item) => containsSecretOrPii(item, seen));
  }
  const record = value as Record<string, unknown>;
  for (const [key, entry] of Object.entries(record)) {
    if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) return true;
    if (containsSecretOrPii(entry, seen)) return true;
  }
  return false;
}

function isValidDocumentRefId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && !stringHasSecretOrPii(value);
}

function normalizeDigest(value: unknown): string | null {
  if (typeof value !== "string" || !DIGEST_RE.test(value)) return null;
  return value.replace(/^sha256:/i, "").toLowerCase();
}

function assertUnitInterval(name: string, value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new BunshoAffectGateError("INVALID_BOUNDS", `${name} must be a finite number in [0, 1]`);
  }
  return value;
}

function canonicalJson(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const row = value as Record<string, unknown>;
  return `{${Object.keys(row)
    .filter((k) => row[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(row[k])}`)
    .join(",")}}`;
}

export interface BunshoAffectContextCheck {
  readonly allowed: boolean;
  readonly context: string;
  readonly prohibited: boolean;
  readonly code: BunshoAffectFailCode | null;
  readonly reason: string;
}

export function checkBunshoAffectContextAllowed(
  context: string,
  consentScope?: BunshoAffectConsentScope | null,
): BunshoAffectContextCheck {
  if ((BUNSHO_AFFECT_PROHIBITED_CONTEXTS as readonly string[]).includes(context)) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: true,
      code: "CONTEXT_PROHIBITED",
      reason: "prohibited under EU AI Act Article 5(1)(f) and ADR-0022",
    });
  }
  if (!(BUNSHO_AFFECT_ALLOWED_CONTEXTS as readonly string[]).includes(context)) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "CONTEXT_NOT_PERMITTED",
      reason: "context is not permitted for Bunsho affect advisory; unknown contexts fail closed",
    });
  }
  if (
    !consentScope ||
    typeof consentScope.reversible !== "boolean" ||
    typeof consentScope.externalTransmission !== "boolean" ||
    typeof consentScope.piiIncluded !== "boolean" ||
    typeof consentScope.impactScope !== "string" ||
    consentScope.impactScope.trim() === ""
  ) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "CONSENT_REQUIRED",
      reason: "KOTOBA-164 consentScope is required (reversible, externalTransmission, piiIncluded, impactScope)",
    });
  }
  if (consentScope.reversible !== true) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "CONSENT_REQUIRED",
      reason: "KOTOBA-164 consentScope must be reversible",
    });
  }
  if (consentScope.externalTransmission !== false) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "CONSENT_REQUIRED",
      reason: "egressOff: externalTransmission must be false",
    });
  }
  if (consentScope.piiIncluded !== false) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "CONSENT_REQUIRED",
      reason: "ADR-0093: piiIncluded must be false",
    });
  }
  if (stringHasSecretOrPii(consentScope.impactScope)) {
    return Object.freeze({
      allowed: false,
      context,
      prohibited: false,
      code: "SECRET_OR_PII_FORBIDDEN",
      reason: "ADR-0093: secret-like or PII material is forbidden in consentScope.impactScope",
    });
  }
  return Object.freeze({
    allowed: true,
    context,
    prohibited: false,
    code: null,
    reason: "permitted authoring context with complete KOTOBA-164 consent scope",
  });
}

export interface DocumentDigestRef {
  readonly documentRefId: string;
  readonly contentDigest: string;
  readonly byteLength: number;
  readonly piiExcluded: true;
  readonly egressOff: true;
}

export function computeDocumentContentDigest(body: string): string {
  if (typeof body !== "string") {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "document body input for hashing must be a string");
  }
  return createHash("sha256").update(body, "utf8").digest("hex");
}

export function createDocumentDigestRef(documentRefId: string, body: string): DocumentDigestRef {
  if (!isValidDocumentRefId(documentRefId)) {
    throw new BunshoAffectGateError(
      "SECRET_OR_PII_FORBIDDEN",
      "documentRefId must be a non-empty opaque reference without secrets or PII",
    );
  }
  const byteLength = Buffer.byteLength(body, "utf8");
  const contentDigest = computeDocumentContentDigest(body);
  return Object.freeze({
    documentRefId,
    contentDigest,
    byteLength,
    piiExcluded: true,
    egressOff: true,
  });
}

export interface BunshoAffectSignalInput {
  readonly enabled: boolean;
  readonly signalId: string;
  readonly documentRefId: string;
  readonly contentDigest: string;
  readonly perspective: BunshoAffectPerspective;
  readonly epistemicStatus?: string;
  readonly modelId: string;
  readonly modelVersion: string;
  readonly valence: number;
  readonly arousal: number;
  readonly dominance: number;
  readonly urgency: number;
  readonly confidence: number;
  readonly categories?: Readonly<Record<string, number>>;
  readonly context: BunshoAffectContext | string;
  readonly consentScope?: BunshoAffectConsentScope | null;
  readonly observedAt: string;
  readonly forensicTruth?: boolean;
}

export interface BunshoAffectSignal {
  readonly signalId: string;
  readonly documentRefId: string;
  readonly contentDigest: string;
  readonly perspective: BunshoAffectPerspective;
  readonly epistemicStatus: "hypothesis";
  readonly valence: number;
  readonly arousal: number;
  readonly dominance: number;
  readonly urgency: number;
  readonly confidence: number;
  readonly categories: Readonly<Record<string, number>>;
  readonly topCategories: readonly Readonly<{ readonly id: string; readonly score: number }>[];
  readonly modelId: string;
  readonly modelVersion: string;
  readonly licenseGatePassed: true;
  readonly attributionRequired: boolean;
  readonly context: BunshoAffectAllowedContext;
  readonly consentScope: Readonly<BunshoAffectConsentScope>;
  readonly observedAt: string;
  readonly piiExcluded: true;
  readonly egressOff: true;
  readonly r2Used: false;
  readonly forensicTruthClaimForbidden: true;
  readonly requiresHumanInterpretation: true;
  readonly taxonomyReference: typeof BUNSHO_AFFECT_TAXONOMY_REFERENCE;
}

export function createBunshoAffectSignal(input: BunshoAffectSignalInput): BunshoAffectSignal {
  if (input.enabled !== true) {
    throw new BunshoAffectGateError("OPT_IN_DISABLED", "affect advisory is default-OFF and requires explicit enabled=true");
  }
  if (containsRawContentKey(input)) {
    throw new BunshoAffectGateError("RAW_CONTENT_FORBIDDEN", "ADR-0093: digests/refs only, raw document content is forbidden");
  }
  if (containsSecretOrPii(input)) {
    throw new BunshoAffectGateError("SECRET_OR_PII_FORBIDDEN", "ADR-0093: secret-like or PII material is forbidden");
  }
  const license = checkBunshoAffectModelLicense(input.modelId);
  if (!license.known) {
    throw new BunshoAffectGateError("UNKNOWN_MODEL", `unknown affect model '${input.modelId}' fails closed`);
  }
  if (!license.licenseGatePassed || !license.commercialAllowed) {
    throw new BunshoAffectGateError("LICENSE_GATE_FAILED", `model '${input.modelId}' is blocked by the license gate`);
  }
  const contextCheck = checkBunshoAffectContextAllowed(input.context, input.consentScope ?? null);
  if (!contextCheck.allowed) {
    throw new BunshoAffectGateError(contextCheck.code ?? "CONSENT_REQUIRED", contextCheck.reason);
  }
  if (input.forensicTruth === true) {
    throw new BunshoAffectGateError(
      "FORENSIC_TRUTH_CLAIM_FORBIDDEN",
      "affect signals are behavioural hypotheses, never forensic truth",
    );
  }
  if (input.epistemicStatus !== undefined && input.epistemicStatus !== "hypothesis") {
    throw new BunshoAffectGateError(
      "OBSERVED_HYPOTHESIS_CONFLATION",
      "BunshoAffectSignal is a hypothesis; observed measurements must remain separate",
    );
  }
  if (input.perspective !== "expressed" && input.perspective !== "perceived-hypothesis") {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "perspective must be 'expressed' or 'perceived-hypothesis'");
  }
  if (typeof input.signalId !== "string" || input.signalId.trim() === "") {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "signalId must be a non-empty string");
  }
  if (typeof input.modelVersion !== "string" || input.modelVersion.trim() === "") {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "modelVersion must be a non-empty string");
  }
  if (!isValidDocumentRefId(input.documentRefId)) {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "documentRefId must be a non-empty opaque reference");
  }
  const normalizedDigest = normalizeDigest(input.contentDigest);
  if (!normalizedDigest) {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "contentDigest must be a sha256 hex digest");
  }
  if (typeof input.observedAt !== "string" || Number.isNaN(Date.parse(input.observedAt))) {
    throw new BunshoAffectGateError("INVALID_BOUNDS", "observedAt must be a valid ISO timestamp");
  }

  const categories: Record<string, number> = {};
  for (const [key, value] of Object.entries(input.categories ?? {})) {
    if (!DIMENSION_IDS.has(key)) {
      throw new BunshoAffectGateError("INVALID_BOUNDS", `unknown semantic-space dimension '${key}'`);
    }
    categories[key] = assertUnitInterval(`categories.${key}`, value);
  }
  const topCategories = Object.freeze(
    Object.entries(categories)
      .map(([id, score]) => Object.freeze({ id, score }))
      .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
      .slice(0, 10),
  );
  const consent = input.consentScope as BunshoAffectConsentScope;
  return Object.freeze({
    signalId: input.signalId,
    documentRefId: input.documentRefId,
    contentDigest: normalizedDigest,
    perspective: input.perspective,
    epistemicStatus: "hypothesis",
    valence: assertUnitInterval("valence", input.valence),
    arousal: assertUnitInterval("arousal", input.arousal),
    dominance: assertUnitInterval("dominance", input.dominance),
    urgency: assertUnitInterval("urgency", input.urgency),
    confidence: assertUnitInterval("confidence", input.confidence),
    categories: Object.freeze(categories),
    topCategories,
    modelId: input.modelId,
    modelVersion: input.modelVersion,
    licenseGatePassed: true,
    attributionRequired: license.attributionRequired,
    context: input.context as BunshoAffectAllowedContext,
    consentScope: Object.freeze({
      reversible: consent.reversible,
      externalTransmission: consent.externalTransmission,
      piiIncluded: consent.piiIncluded,
      impactScope: consent.impactScope,
    }),
    observedAt: input.observedAt,
    piiExcluded: true,
    egressOff: true,
    r2Used: false,
    forensicTruthClaimForbidden: true,
    requiresHumanInterpretation: true,
    taxonomyReference: BUNSHO_AFFECT_TAXONOMY_REFERENCE,
  });
}

export interface BunshoAffectAdvisoryRequest {
  readonly documentRefId: string;
  readonly contentDigest: string;
  readonly config?: BunshoAffectAdvisoryConfig | null;
  readonly signal?: Omit<BunshoAffectSignalInput, "enabled"> | BunshoAffectSignalInput | null;
  readonly offline?: boolean;
  readonly now?: number;
}

export interface BunshoAffectAdvisory {
  readonly scope: typeof BUNSHO_AFFECT_SCOPE;
  readonly adr: typeof BUNSHO_AFFECT_ADR;
  readonly linearIssue: typeof BUNSHO_AFFECT_LINEAR;
  readonly parentIssue: typeof BUNSHO_AFFECT_PARENT_LINEAR;
  readonly status: "available" | "unavailable";
  readonly enabled: boolean;
  readonly gatePassed: boolean;
  readonly failCode: BunshoAffectFailCode | null;
  readonly documentRefId: string | null;
  readonly contentDigest: string | null;
  readonly signal: BunshoAffectSignal | null;
  readonly elevatedUrgencyHint: boolean;
  readonly tensionOrDistressHint: boolean;
  readonly recommendCarefulToneReview: boolean;
  readonly reasons: readonly string[];
  readonly advisoryDigest: string;
  readonly proposalOnly: true;
  readonly authorityMutated: false;
  readonly requiresOwnerMutated: false;
  readonly holdMutated: false;
  readonly rewardMutated: false;
  readonly consentMutated: false;
  readonly blocksEditing: false;
  readonly blocksSaving: false;
  readonly blocksPublishing: false;
  readonly piiExcluded: true;
  readonly egressOff: true;
  readonly r2Used: false;
  readonly forensicTruthClaimForbidden: true;
  readonly requiresHumanInterpretation: true;
}

function buildAdvisory(params: {
  status: "available" | "unavailable";
  enabled: boolean;
  gatePassed: boolean;
  failCode: BunshoAffectFailCode | null;
  documentRefId: string | null;
  contentDigest: string | null;
  signal: BunshoAffectSignal | null;
  elevatedUrgencyHint: boolean;
  tensionOrDistressHint: boolean;
  reasons: readonly string[];
}): BunshoAffectAdvisory {
  const recommendCarefulToneReview = params.elevatedUrgencyHint || params.tensionOrDistressHint;
  const advisoryDigest = createHash("sha256")
    .update(
      canonicalJson({
        scope: BUNSHO_AFFECT_SCOPE,
        adr: BUNSHO_AFFECT_ADR,
        status: params.status,
        enabled: params.enabled,
        gatePassed: params.gatePassed,
        failCode: params.failCode,
        documentRefId: params.documentRefId,
        contentDigest: params.contentDigest,
        signalId: params.signal?.signalId ?? null,
        perspective: params.signal?.perspective ?? null,
        modelId: params.signal?.modelId ?? null,
        elevatedUrgencyHint: params.elevatedUrgencyHint,
        tensionOrDistressHint: params.tensionOrDistressHint,
        recommendCarefulToneReview,
        reasons: params.reasons,
      }),
      "utf8",
    )
    .digest("hex");
  return Object.freeze({
    scope: BUNSHO_AFFECT_SCOPE,
    adr: BUNSHO_AFFECT_ADR,
    linearIssue: BUNSHO_AFFECT_LINEAR,
    parentIssue: BUNSHO_AFFECT_PARENT_LINEAR,
    status: params.status,
    enabled: params.enabled,
    gatePassed: params.gatePassed,
    failCode: params.failCode,
    documentRefId: params.documentRefId,
    contentDigest: params.contentDigest,
    signal: params.signal,
    elevatedUrgencyHint: params.elevatedUrgencyHint,
    tensionOrDistressHint: params.tensionOrDistressHint,
    recommendCarefulToneReview,
    reasons: Object.freeze([...params.reasons]),
    advisoryDigest,
    proposalOnly: true,
    authorityMutated: false,
    requiresOwnerMutated: false,
    holdMutated: false,
    rewardMutated: false,
    consentMutated: false,
    blocksEditing: false,
    blocksSaving: false,
    blocksPublishing: false,
    piiExcluded: true,
    egressOff: true,
    r2Used: false,
    forensicTruthClaimForbidden: true,
    requiresHumanInterpretation: true,
  });
}

function safeDocRef(value: unknown): string | null {
  return isValidDocumentRefId(value) ? value : null;
}

export function evaluateBunshoAffectAdvisory(request: BunshoAffectAdvisoryRequest): BunshoAffectAdvisory {
  const safeRef = safeDocRef(request?.documentRefId);
  const safeDigest = normalizeDigest(request?.contentDigest);

  if (containsRawContentKey(request)) {
    return buildAdvisory({
      status: "unavailable",
      enabled: request?.config?.enabled === true,
      gatePassed: false,
      failCode: "RAW_CONTENT_FORBIDDEN",
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["RAW_CONTENT_FORBIDDEN"],
    });
  }
  if (containsSecretOrPii(request)) {
    return buildAdvisory({
      status: "unavailable",
      enabled: request?.config?.enabled === true,
      gatePassed: false,
      failCode: "SECRET_OR_PII_FORBIDDEN",
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["SECRET_OR_PII_FORBIDDEN"],
    });
  }

  const config = request?.config ?? DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG;
  if (config.enabled !== true) {
    return buildAdvisory({
      status: "unavailable",
      enabled: false,
      gatePassed: false,
      failCode: "OPT_IN_DISABLED",
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["disabled-by-default"],
    });
  }

  if (!safeRef || !safeDigest) {
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: false,
      failCode: "INVALID_BOUNDS",
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["INVALID_BOUNDS"],
    });
  }

  if (config.modelId !== undefined) {
    const modelCheck = checkBunshoAffectModelLicense(config.modelId);
    if (!modelCheck.known || !modelCheck.licenseGatePassed || !modelCheck.commercialAllowed) {
      const code: BunshoAffectFailCode = modelCheck.known ? "LICENSE_GATE_FAILED" : "UNKNOWN_MODEL";
      return buildAdvisory({
        status: "unavailable",
        enabled: true,
        gatePassed: false,
        failCode: code,
        documentRefId: safeRef,
        contentDigest: safeDigest,
        signal: null,
        elevatedUrgencyHint: false,
        tensionOrDistressHint: false,
        reasons: [code],
      });
    }
  }

  const contextCheck = checkBunshoAffectContextAllowed(
    config.context ?? DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG.context ?? "authoring-expression-check",
    config.consentScope ?? null,
  );
  if (!contextCheck.allowed) {
    const code = contextCheck.code ?? "CONSENT_REQUIRED";
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: false,
      failCode: code,
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: [code],
    });
  }

  if (request.offline === true) {
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: true,
      failCode: null,
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["offline-unavailable"],
    });
  }

  if (!request.signal) {
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: true,
      failCode: null,
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["no-affect-signal"],
    });
  }

  let signal: BunshoAffectSignal;
  try {
    signal = createBunshoAffectSignal({
      ...request.signal,
      enabled: config.enabled === true && ("enabled" in request.signal ? request.signal.enabled !== false : true),
    });
  } catch (err) {
    const code = err instanceof BunshoAffectGateError ? err.code : "INVALID_BOUNDS";
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: false,
      failCode: code,
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: [code],
    });
  }

  if (signal.documentRefId !== safeRef || signal.contentDigest !== safeDigest) {
    return buildAdvisory({
      status: "unavailable",
      enabled: true,
      gatePassed: false,
      failCode: "INVALID_BOUNDS",
      documentRefId: safeRef,
      contentDigest: safeDigest,
      signal: null,
      elevatedUrgencyHint: false,
      tensionOrDistressHint: false,
      reasons: ["digest-or-ref-mismatch"],
    });
  }

  if (config.live === true) {
    const now = request.now ?? Date.now();
    const maxAgeMs = config.maxAgeMs ?? DEFAULT_MAX_AGE_MS;
    const observedMs = Date.parse(signal.observedAt);
    if (Number.isNaN(observedMs) || now - observedMs > maxAgeMs || observedMs > now) {
      return buildAdvisory({
        status: "unavailable",
        enabled: true,
        gatePassed: true,
        failCode: null,
        documentRefId: safeRef,
        contentDigest: safeDigest,
        signal: null,
        elevatedUrgencyHint: false,
        tensionOrDistressHint: false,
        reasons: ["stale-or-future-timestamp"],
      });
    }
  }

  const elevatedUrgencyHint = signal.urgency >= 0.7;
  const tensionOrDistressHint = signal.arousal >= 0.65 && signal.valence <= 0.4;
  const reasons: string[] = [];
  if (elevatedUrgencyHint) reasons.push("elevated-urgency-hint");
  if (tensionOrDistressHint) reasons.push("tension-or-distress-hint");

  return buildAdvisory({
    status: "available",
    enabled: true,
    gatePassed: true,
    failCode: null,
    documentRefId: safeRef,
    contentDigest: safeDigest,
    signal,
    elevatedUrgencyHint,
    tensionOrDistressHint,
    reasons,
  });
}

export interface AttachedBunshoAffectAdvisory<T extends Record<string, unknown>> {
  readonly workflow: T;
  readonly affectAdvisory: BunshoAffectAdvisory;
  readonly workflowBlocked: false;
}

export function attachBunshoAffectAdvisory<T extends Record<string, unknown>>(
  workflowResult: T,
  request: BunshoAffectAdvisoryRequest,
): AttachedBunshoAffectAdvisory<T> {
  return Object.freeze({
    workflow: workflowResult,
    affectAdvisory: evaluateBunshoAffectAdvisory(request),
    workflowBlocked: false,
  });
}

export interface HandanAffectRecord {
  readonly scope: typeof BUNSHO_AFFECT_SCOPE;
  readonly adr: typeof BUNSHO_AFFECT_ADR;
  readonly status: "available" | "unavailable";
  readonly documentRefId: string | null;
  readonly contentDigest: string | null;
  readonly perspective: BunshoAffectPerspective | null;
  readonly modelId: string | null;
  readonly epistemicStatus: "hypothesis";
  readonly elevatedUrgencyHint: boolean;
  readonly tensionOrDistressHint: boolean;
  readonly recommendCarefulToneReview: boolean;
  readonly failCode: BunshoAffectFailCode | null;
  readonly advisoryDigest: string;
  readonly proposalOnly: true;
  readonly authorityMutated: false;
  readonly piiExcluded: true;
  readonly egressOff: true;
  readonly r2Used: false;
  readonly forensicTruthClaimForbidden: true;
  readonly requiresHumanInterpretation: true;
}

export function toHandanAffectRecord(advisory: BunshoAffectAdvisory): HandanAffectRecord {
  return Object.freeze({
    scope: advisory.scope,
    adr: advisory.adr,
    status: advisory.status,
    documentRefId: advisory.documentRefId,
    contentDigest: advisory.contentDigest,
    perspective: advisory.signal?.perspective ?? null,
    modelId: advisory.signal?.modelId ?? null,
    epistemicStatus: "hypothesis",
    elevatedUrgencyHint: advisory.elevatedUrgencyHint,
    tensionOrDistressHint: advisory.tensionOrDistressHint,
    recommendCarefulToneReview: advisory.recommendCarefulToneReview,
    failCode: advisory.failCode,
    advisoryDigest: advisory.advisoryDigest,
    proposalOnly: true,
    authorityMutated: false,
    piiExcluded: true,
    egressOff: true,
    r2Used: false,
    forensicTruthClaimForbidden: true,
    requiresHumanInterpretation: true,
  });
}
