import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-bunsho under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objBunshoDocument = defineObject({
  apiName: "BunshoDocument",
  displayName: "Bunsho Document",
  pluralDisplayName: "Bunsho Documents",
  description: "A Kotoba S-form document managed by the Bunsho dapp, representing the primary authored artifact.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    documentTitle: str(),
    kotobaFormId: str(),
    isDraft: bool(),
    lastModifiedAt: ts(),
    wordCount: int(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKotobaFormSpec = defineObject({
  apiName: "KotobaFormSpec",
  displayName: "Kotoba S-Form Specification",
  pluralDisplayName: "Kotoba S-Form Specifications",
  description: "A Kotoba S-form schema definition that constrains the structure and semantics of Bunsho documents.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    formName: str(),
    schemaVersion: str(),
    isPublished: bool(),
    publishedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objAmuSelfhostBuild = defineObject({
  apiName: "AmuSelfhostBuild",
  displayName: "Amu Selfhost Build",
  pluralDisplayName: "Amu Selfhost Builds",
  description: "A compilation artifact produced by Amu selfhost from Kotoba source targeting Wasm or QEMU-qualified OS hosts.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    buildTarget: str(),
    sourceFormId: str(),
    buildStatus: str(),
    buildDurationMs: int(),
    completedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objLocalStorageSnapshot = defineObject({
  apiName: "LocalStorageSnapshot",
  displayName: "Local Storage Snapshot",
  pluralDisplayName: "Local Storage Snapshots",
  description: "A point-in-time snapshot of the user's local-first document state managed via transactional storage.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    snapshotCid: str(),
    documentId: str(),
    isTransactional: bool(),
    capturedAt: ts(),
    storageSizeBytes: int(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objHostBoundary = defineObject({
  apiName: "HostBoundary",
  displayName: "Host Boundary",
  pluralDisplayName: "Host Boundarys",
  description: "A defined execution boundary (browser, Itonami OS, QEMU, Tauri) that governs where a Bunsho artifact can run.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    hostType: str(),
    isQualified: bool(),
    consentPolicy: str(),
    qualifiedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objReleaseGate = defineObject({
  apiName: "ReleaseGate",
  displayName: "Release Gate",
  pluralDisplayName: "Release Gates",
  description: "A gate in the release pipeline that must pass before a Bunsho artifact can be published or deployed.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gateName: str(),
    isPassed: bool(),
    evidenceRef: str(),
    evaluatedAt: ts(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkDocumentConformsToForm = defineLink({
  apiName: "documentConformsToForm",
  one: {
    object: objBunshoDocument,
    metadata: {
      apiName: "conformingDocuments",
      displayName: "conformingDocuments",
      pluralDisplayName: "conformingDocuments",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKotobaFormSpec,
    metadata: {
      apiName: "governingForm",
      displayName: "governingForm",
      pluralDisplayName: "governingForm",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFormSpecProducesBuild = defineLink({
  apiName: "formSpecProducesBuild",
  one: {
    object: objKotobaFormSpec,
    metadata: {
      apiName: "producedBuilds",
      displayName: "producedBuilds",
      pluralDisplayName: "producedBuilds",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAmuSelfhostBuild,
    metadata: {
      apiName: "sourceForm",
      displayName: "sourceForm",
      pluralDisplayName: "sourceForm",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDocumentHasSnapshot = defineLink({
  apiName: "documentHasSnapshot",
  one: {
    object: objBunshoDocument,
    metadata: {
      apiName: "snapshots",
      displayName: "snapshots",
      pluralDisplayName: "snapshots",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objLocalStorageSnapshot,
    metadata: {
      apiName: "parentDocument",
      displayName: "parentDocument",
      pluralDisplayName: "parentDocument",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBuildRunsOnHost = defineLink({
  apiName: "buildRunsOnHost",
  one: {
    object: objAmuSelfhostBuild,
    metadata: {
      apiName: "hostedBuilds",
      displayName: "hostedBuilds",
      pluralDisplayName: "hostedBuilds",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHostBoundary,
    metadata: {
      apiName: "targetHost",
      displayName: "targetHost",
      pluralDisplayName: "targetHost",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkHostBoundaryGatesRelease = defineLink({
  apiName: "hostBoundaryGatesRelease",
  one: {
    object: objHostBoundary,
    metadata: {
      apiName: "gatingReleases",
      displayName: "gatingReleases",
      pluralDisplayName: "gatingReleases",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objReleaseGate,
    metadata: {
      apiName: "qualifyingHost",
      displayName: "qualifyingHost",
      pluralDisplayName: "qualifyingHost",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionPublishKotobaForm = defineCreateObjectAction({
  objectType: objKotobaFormSpec,
  apiName: "publish-kotoba-form",
  displayName: "Publish Kotoba Form",
  description: "Marks a Kotoba S-form specification as published and records the publication timestamp.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    formName: reqStr(),
    schemaVersion: reqStr(),
    isPublished: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionTriggerAmuBuild = defineCreateObjectAction({
  objectType: objAmuSelfhostBuild,
  apiName: "trigger-amu-build",
  displayName: "Trigger Amu Build",
  description: "Initiates a new Amu selfhost compilation from a Kotoba form specification.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    buildTarget: reqStr(),
    sourceFormId: reqStr(),
    buildStatus: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCaptureStorageSnapshot = defineCreateObjectAction({
  objectType: objLocalStorageSnapshot,
  apiName: "capture-storage-snapshot",
  displayName: "Capture Storage Snapshot",
  description: "Creates a point-in-time snapshot of the current document state in transactional storage.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    snapshotCid: reqStr(),
    documentId: reqStr(),
    isTransactional: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionQualifyHostBoundary = defineCreateObjectAction({
  objectType: objHostBoundary,
  apiName: "qualify-host-boundary",
  displayName: "Qualify Host Boundary",
  description: "Runs qualification checks against a host boundary and records the result.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    hostType: reqStr(),
    isQualified: reqBool(),
    consentPolicy: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionEvaluateReleaseGate = defineCreateObjectAction({
  objectType: objReleaseGate,
  apiName: "evaluate-release-gate",
  displayName: "Evaluate Release Gate",
  description: "Evaluates whether a release gate has been satisfied based on linked evidence.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    gateName: reqStr(),
    isPassed: reqBool(),
    evidenceRef: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
