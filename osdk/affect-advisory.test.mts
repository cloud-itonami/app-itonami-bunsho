import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BUNSHO_AFFECT_ALLOWED_MODEL_IDS,
  BUNSHO_AFFECT_BLOCKED_MODEL_IDS,
  BUNSHO_AFFECT_PROHIBITED_CONTEXTS,
  BunshoAffectGateError,
  DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG,
  SEMANTIC_SPACE_DIMENSIONS,
  attachBunshoAffectAdvisory,
  checkBunshoAffectContextAllowed,
  checkBunshoAffectModelLicense,
  computeDocumentContentDigest,
  createBunshoAffectSignal,
  createDocumentDigestRef,
  evaluateBunshoAffectAdvisory,
  toHandanAffectRecord,
  type BunshoAffectConsentScope,
  type BunshoAffectSignalInput,
} from "./affect-advisory.mts";

const VALID_DOC_REF = "doc-bunsho-001";
const SAMPLE_BODY = "This confidential draft contains Alice private notes and phone 090-1234-5678.";
const VALID_DIGEST = computeDocumentContentDigest(SAMPLE_BODY);
const VALID_CONSENT: BunshoAffectConsentScope = {
  reversible: true,
  externalTransmission: false,
  piiIncluded: false,
  impactScope: "self-authoring-draft",
};

function baseSignalInput(overrides: Partial<BunshoAffectSignalInput> = {}): BunshoAffectSignalInput {
  return {
    enabled: true,
    signalId: "sig-bunsho-1",
    documentRefId: VALID_DOC_REF,
    contentDigest: VALID_DIGEST,
    perspective: "expressed",
    modelId: "murakumo:qwen4-35b-a3b",
    modelVersion: "2026-12-29",
    valence: 0.72,
    arousal: 0.31,
    dominance: 0.55,
    urgency: 0.2,
    confidence: 0.82,
    categories: { gratitude: 0.65, neutral: 0.25 },
    context: "authoring-expression-check",
    consentScope: VALID_CONSENT,
    observedAt: "2026-12-29T08:00:00.000Z",
    ...overrides,
  };
}

function cleanSignalInput(overrides: Partial<BunshoAffectSignalInput> = {}): BunshoAffectSignalInput {
  return baseSignalInput(overrides);
}

function assertNonBlockingInvariants(advisory: ReturnType<typeof evaluateBunshoAffectAdvisory>) {
  assert.equal(advisory.proposalOnly, true);
  assert.equal(advisory.authorityMutated, false);
  assert.equal(advisory.requiresOwnerMutated, false);
  assert.equal(advisory.holdMutated, false);
  assert.equal(advisory.rewardMutated, false);
  assert.equal(advisory.consentMutated, false);
  assert.equal(advisory.blocksEditing, false);
  assert.equal(advisory.blocksSaving, false);
  assert.equal(advisory.blocksPublishing, false);
  assert.equal(advisory.piiExcluded, true);
  assert.equal(advisory.egressOff, true);
  assert.equal(advisory.r2Used, false);
  assert.equal(advisory.forensicTruthClaimForbidden, true);
  assert.equal(advisory.requiresHumanInterpretation, true);
}

describe("Bunsho Affect Signal advisory contract (AWAI-4619 / ADR-0037)", () => {
  it("is default-OFF and returns non-blocking unavailable when disabled", () => {
    assert.equal(DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG.enabled, false);
    assert.equal(DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG.consentScope, null);

    const omittedConfig = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      signal: cleanSignalInput(),
    });
    assert.equal(omittedConfig.status, "unavailable");
    assert.equal(omittedConfig.enabled, false);
    assert.equal(omittedConfig.failCode, "OPT_IN_DISABLED");
    assert.equal(omittedConfig.signal, null);
    assert.deepEqual(omittedConfig.reasons, ["disabled-by-default"]);
    assertNonBlockingInvariants(omittedConfig);

    const explicitOff = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      config: { ...DEFAULT_BUNSHO_AFFECT_ADVISORY_CONFIG, enabled: false },
      signal: cleanSignalInput(),
    });
    assert.equal(explicitOff.status, "unavailable");
    assert.equal(explicitOff.failCode, "OPT_IN_DISABLED");
    assertNonBlockingInvariants(explicitOff);

    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ enabled: false })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "OPT_IN_DISABLED",
    );
  });

  it("enforces KOTOBA-164 consent scope and permitted authoring contexts", () => {
    assert.equal(checkBunshoAffectContextAllowed("authoring-expression-check", VALID_CONSENT).allowed, true);
    assert.equal(checkBunshoAffectContextAllowed("self-communication-aid", VALID_CONSENT).allowed, true);

    const badConsents: Array<BunshoAffectConsentScope | null> = [
      null,
      { ...VALID_CONSENT, reversible: false },
      { ...VALID_CONSENT, externalTransmission: true },
      { ...VALID_CONSENT, piiIncluded: true },
      { ...VALID_CONSENT, impactScope: "   " },
    ];
    for (const consentScope of badConsents) {
      const check = checkBunshoAffectContextAllowed("authoring-expression-check", consentScope);
      assert.equal(check.allowed, false);
      assert.equal(check.code, "CONSENT_REQUIRED");

      const advisory = evaluateBunshoAffectAdvisory({
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context: "authoring-expression-check", consentScope },
        signal: cleanSignalInput({ consentScope }),
      });
      assert.equal(advisory.status, "unavailable");
      assert.equal(advisory.gatePassed, false);
      assert.equal(advisory.failCode, "CONSENT_REQUIRED");
      assertNonBlockingInvariants(advisory);
    }

    const piiInScope = checkBunshoAffectContextAllowed("authoring-expression-check", {
      ...VALID_CONSENT,
      impactScope: "alice@example.com",
    });
    assert.equal(piiInScope.allowed, false);
    assert.equal(piiInScope.code, "SECRET_OR_PII_FORBIDDEN");
  });

  it("fails closed on all EU AI Act Art. 5(1)(f) prohibited and unknown contexts", () => {
    for (const context of BUNSHO_AFFECT_PROHIBITED_CONTEXTS) {
      const check = checkBunshoAffectContextAllowed(context, VALID_CONSENT);
      assert.equal(check.allowed, false, context);
      assert.equal(check.prohibited, true, context);
      assert.equal(check.code, "CONTEXT_PROHIBITED", context);
      assert.match(check.reason, /EU AI Act Article 5\(1\)\(f\)/);

      assert.throws(
        () => createBunshoAffectSignal(cleanSignalInput({ context })),
        (err: unknown) => err instanceof BunshoAffectGateError && err.code === "CONTEXT_PROHIBITED",
      );

      const advisory = evaluateBunshoAffectAdvisory({
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context, consentScope: VALID_CONSENT },
        signal: cleanSignalInput({ context }),
      });
      assert.equal(advisory.status, "unavailable");
      assert.equal(advisory.failCode, "CONTEXT_PROHIBITED");
      assertNonBlockingInvariants(advisory);
    }

    const unknownCheck = checkBunshoAffectContextAllowed("public-media-analysis", VALID_CONSENT);
    assert.equal(unknownCheck.allowed, false);
    assert.equal(unknownCheck.prohibited, false);
    assert.equal(unknownCheck.code, "CONTEXT_NOT_PERMITTED");
  });

  it("allows only the commercial-safe non-Hume model allowlist and blocks Hume, qwen2.5-omni-3b, and unverified models", () => {
    assert.deepEqual([...BUNSHO_AFFECT_ALLOWED_MODEL_IDS], [
      "murakumo:qwen4-35b-a3b",
      "qwen:qwen2.5-omni-7b",
      "openbmb:minicpm-o-2.6",
      "openbmb:minicpm-o-4.5",
      "samlowe:roberta-base-go_emotions",
    ]);
    assert.deepEqual([...BUNSHO_AFFECT_BLOCKED_MODEL_IDS], [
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
    ]);

    for (const modelId of BUNSHO_AFFECT_ALLOWED_MODEL_IDS) {
      const check = checkBunshoAffectModelLicense(modelId);
      assert.equal(check.known, true, modelId);
      assert.equal(check.licenseGatePassed, true, modelId);
      assert.equal(check.commercialAllowed, true, modelId);
      const signal = createBunshoAffectSignal(cleanSignalInput({ modelId }));
      assert.equal(signal.licenseGatePassed, true);
    }

    for (const modelId of BUNSHO_AFFECT_BLOCKED_MODEL_IDS) {
      const check = checkBunshoAffectModelLicense(modelId);
      assert.equal(check.known, true, modelId);
      assert.equal(check.licenseGatePassed, false, modelId);
      assert.equal(check.commercialAllowed, false, modelId);
      assert.throws(
        () => createBunshoAffectSignal(cleanSignalInput({ modelId })),
        (err: unknown) => err instanceof BunshoAffectGateError && err.code === "LICENSE_GATE_FAILED",
      );
      const advisory = evaluateBunshoAffectAdvisory({
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT, modelId },
        signal: cleanSignalInput({ modelId }),
      });
      assert.equal(advisory.status, "unavailable");
      assert.equal(advisory.failCode, "LICENSE_GATE_FAILED");
      assertNonBlockingInvariants(advisory);
    }

    const unknown = checkBunshoAffectModelLicense("vendor:unlisted-model");
    assert.equal(unknown.known, false);
    assert.equal(unknown.licenseGatePassed, false);
    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ modelId: "vendor:unlisted-model" })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "UNKNOWN_MODEL",
    );
  });

  it("enforces ADR-0093 digest-only output with zero raw document body or PII in Handan records", () => {
    assert.equal(SEMANTIC_SPACE_DIMENSIONS.length, 28);
    const ref = createDocumentDigestRef(VALID_DOC_REF, SAMPLE_BODY);
    assert.equal(ref.contentDigest, VALID_DIGEST);
    assert.match(ref.contentDigest, /^[0-9a-f]{64}$/);
    assert.equal(ref.piiExcluded, true);
    assert.equal(ref.egressOff, true);
    assert.equal(JSON.stringify(ref).includes("Alice"), false);
    assert.equal(JSON.stringify(ref).includes("090-1234-5678"), false);

    for (const rawKey of ["rawBody", "rawText", "documentBody", "body", "bodyJson", "plaintext"]) {
      const payload = { ...cleanSignalInput(), [rawKey]: SAMPLE_BODY };
      assert.throws(
        () => createBunshoAffectSignal(payload),
        (err: unknown) => err instanceof BunshoAffectGateError && err.code === "RAW_CONTENT_FORBIDDEN",
      );
      const advisory = evaluateBunshoAffectAdvisory({
        documentRefId: ref.documentRefId,
        contentDigest: ref.contentDigest,
        config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
        signal: payload,
      });
      assert.equal(advisory.status, "unavailable");
      assert.equal(advisory.failCode, "RAW_CONTENT_FORBIDDEN");
      assert.equal(JSON.stringify(advisory).includes("Alice"), false);
    }

    const secretInput = cleanSignalInput({ signalId: "token=supersecretvalue123456" });
    assert.throws(
      () => createBunshoAffectSignal(secretInput),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "SECRET_OR_PII_FORBIDDEN",
    );

    const piiRefAdvisory = evaluateBunshoAffectAdvisory({
      documentRefId: "user@example.com",
      contentDigest: VALID_DIGEST,
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
    });
    assert.equal(piiRefAdvisory.status, "unavailable");
    assert.equal(piiRefAdvisory.failCode, "SECRET_OR_PII_FORBIDDEN");
    assert.equal(piiRefAdvisory.documentRefId, null);
    assert.equal(JSON.stringify(piiRefAdvisory).includes("user@example.com"), false);

    for (const perspective of ["expressed", "perceived-hypothesis"] as const) {
      const advisory = evaluateBunshoAffectAdvisory({
        documentRefId: ref.documentRefId,
        contentDigest: `sha256:${ref.contentDigest.toUpperCase()}`,
        config: { enabled: true, context: "self-communication-aid", consentScope: VALID_CONSENT, perspective },
        signal: cleanSignalInput({
          context: "self-communication-aid",
          perspective,
          valence: 0.25,
          arousal: 0.8,
          urgency: 0.85,
        }),
      });
      assert.equal(advisory.status, "available");
      assert.equal(advisory.elevatedUrgencyHint, true);
      assert.equal(advisory.tensionOrDistressHint, true);
      assert.equal(advisory.recommendCarefulToneReview, true);
      assertNonBlockingInvariants(advisory);

      const handanRecord = toHandanAffectRecord(advisory);
      assert.equal(handanRecord.documentRefId, ref.documentRefId);
      assert.equal(handanRecord.contentDigest, ref.contentDigest);
      assert.equal(handanRecord.perspective, perspective);
      assert.equal(handanRecord.epistemicStatus, "hypothesis");
      assert.equal(handanRecord.proposalOnly, true);
      assert.equal(handanRecord.authorityMutated, false);
      assert.equal(handanRecord.piiExcluded, true);
      assert.equal(handanRecord.egressOff, true);
      assert.equal(handanRecord.r2Used, false);
      assert.equal(handanRecord.forensicTruthClaimForbidden, true);
      assert.equal(handanRecord.requiresHumanInterpretation, true);
      const serialized = JSON.stringify(handanRecord);
      assert.equal(serialized.includes("Alice"), false);
      assert.equal(serialized.includes("confidential draft"), false);
      assert.equal(serialized.includes("090-1234-5678"), false);
    }
  });

  it("enforces epistemic separation and numeric/dimension bounds", () => {
    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ epistemicStatus: "observed" })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "OBSERVED_HYPOTHESIS_CONFLATION",
    );
    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ forensicTruth: true })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "FORENSIC_TRUTH_CLAIM_FORBIDDEN",
    );
    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ valence: 1.2 })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "INVALID_BOUNDS",
    );
    assert.throws(
      () => createBunshoAffectSignal(cleanSignalInput({ categories: { unknown_emotion: 0.5 } })),
      (err: unknown) => err instanceof BunshoAffectGateError && err.code === "INVALID_BOUNDS",
    );
  });

  it("degrades cleanly to unavailable when offline, missing signal, mismatched digest, or stale", () => {
    const offline = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
      offline: true,
    });
    assert.equal(offline.status, "unavailable");
    assert.equal(offline.gatePassed, true);
    assert.equal(offline.failCode, null);
    assert.deepEqual(offline.reasons, ["offline-unavailable"]);
    assertNonBlockingInvariants(offline);

    const noSignal = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
    });
    assert.equal(noSignal.status, "unavailable");
    assert.deepEqual(noSignal.reasons, ["no-affect-signal"]);
    assertNonBlockingInvariants(noSignal);

    const mismatched = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: "b".repeat(64),
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
      signal: cleanSignalInput(),
    });
    assert.equal(mismatched.status, "unavailable");
    assert.equal(mismatched.failCode, "INVALID_BOUNDS");
    assert.deepEqual(mismatched.reasons, ["digest-or-ref-mismatch"]);

    const stale = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT, live: true },
      signal: cleanSignalInput({ observedAt: "2026-12-29T08:00:00.000Z" }),
      now: Date.parse("2026-12-29T09:00:00.000Z"),
    });
    assert.equal(stale.status, "unavailable");
    assert.deepEqual(stale.reasons, ["stale-or-future-timestamp"]);

    const future = evaluateBunshoAffectAdvisory({
      documentRefId: VALID_DOC_REF,
      contentDigest: VALID_DIGEST,
      config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT, live: true },
      signal: cleanSignalInput({ observedAt: "2026-12-29T10:00:00.000Z" }),
      now: Date.parse("2026-12-29T09:00:00.000Z"),
    });
    assert.equal(future.status, "unavailable");
    assert.deepEqual(future.reasons, ["stale-or-future-timestamp"]);
  });

  it("never blocks document editing, saving, or publishing across all outcomes", () => {
    const workflow = { action: "save", saved: true, published: true, entityId: VALID_DOC_REF };
    const scenarios = [
      { documentRefId: VALID_DOC_REF, contentDigest: VALID_DIGEST },
      {
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
        offline: true,
      },
      {
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context: "workplace-monitoring", consentScope: VALID_CONSENT },
      },
      {
        documentRefId: VALID_DOC_REF,
        contentDigest: VALID_DIGEST,
        config: { enabled: true, context: "authoring-expression-check", consentScope: VALID_CONSENT },
        signal: cleanSignalInput(),
      },
    ];
    for (const req of scenarios) {
      const wrapped = attachBunshoAffectAdvisory(workflow, req);
      assert.equal(wrapped.workflowBlocked, false);
      assert.deepEqual(wrapped.workflow, workflow);
      assertNonBlockingInvariants(wrapped.affectAdvisory);
    }
  });
});
