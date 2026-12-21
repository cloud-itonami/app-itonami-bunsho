import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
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

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objBunshoDocument = defineObject({
  apiName: "BunshoDocument",
  displayName: "Bunsho Document",
  pluralDisplayName: "Bunsho Documents",
  description: "A Kotoba S-form document managed by the Bunsho dapp, representing authored content with heading structure and CID anchoring.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    documentTitle: str(),
    contentCid: str(),
    headingCount: int(),
    isDraft: bool(),
    lastModifiedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objDocumentGateway = defineObject({
  apiName: "DocumentGateway",
  displayName: "Document Gateway",
  pluralDisplayName: "Document Gateways",
  description: "A gateway endpoint responsible for routing document read/write operations between local storage and remote hosts.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gatewayUrl: str(),
    latencyMs: dbl(),
    lastHealthCheckAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objTransactionalStorage = defineObject({
  apiName: "TransactionalStorage",
  displayName: "Transactional Storage",
  pluralDisplayName: "Transactional Storages",
  description: "Local IndexedDB-backed storage component providing transactional persistence for Bunsho documents.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    storageBackend: str(),
    backupCount: int(),
    isRestartSafe: bool(),
    lastBackupAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKotobaSform = defineObject({
  apiName: "KotobaSform",
  displayName: "Kotoba S-Form",
  pluralDisplayName: "Kotoba S-Forms",
  description: "A Kotoba S-form specification defining the structural schema for document content and validation rules.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    formName: str(),
    fieldCount: int(),
    isImmutable: bool(),
    publishedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCrossHostSession = defineObject({
  apiName: "CrossHostSession",
  displayName: "Cross-Host Session",
  pluralDisplayName: "Cross-Host Sessions",
  description: "A session representing document state synchronization across multiple hosts (browser, OS, Android).",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    originHost: str(),
    targetHost: str(),
    transferProgress: dbl(),
    isPrivate: bool(),
    startedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objValidationEvidence = defineObject({
  apiName: "ValidationEvidence",
  displayName: "Validation Evidence",
  pluralDisplayName: "Validation Evidences",
  description: "An evidence artifact recording the outcome of a Bunsho validation run against a Kotoba S-form.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    evidenceFile: str(),
    passRate: dbl(),
    isCorruptRecovery: bool(),
    recordedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkDocumentHasGateway = defineLink({
  apiName: "documentHasGateway",
  one: {
    object: objBunshoDocument,
    metadata: {
      apiName: "document",
      displayName: "document",
      pluralDisplayName: "document",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objDocumentGateway,
    metadata: {
      apiName: "gateways",
      displayName: "gateways",
      pluralDisplayName: "gateways",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDocumentStoredIn = defineLink({
  apiName: "documentStoredIn",
  one: {
    object: objBunshoDocument,
    metadata: {
      apiName: "documentViaDocumentStoredIn",
      displayName: "documentViaDocumentStoredIn",
      pluralDisplayName: "documentViaDocumentStoredIn",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objTransactionalStorage,
    metadata: {
      apiName: "storageInstances",
      displayName: "storageInstances",
      pluralDisplayName: "storageInstances",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkDocumentConformsToForm = defineLink({
  apiName: "documentConformsToForm",
  one: {
    object: objBunshoDocument,
    metadata: {
      apiName: "documentViaDocumentConformsToForm",
      displayName: "documentViaDocumentConformsToForm",
      pluralDisplayName: "documentViaDocumentConformsToForm",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKotobaSform,
    metadata: {
      apiName: "conformingDocuments",
      displayName: "conformingDocuments",
      pluralDisplayName: "conformingDocuments",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkSessionTransfersDocument = defineLink({
  apiName: "sessionTransfersDocument",
  one: {
    object: objCrossHostSession,
    metadata: {
      apiName: "session",
      displayName: "session",
      pluralDisplayName: "session",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBunshoDocument,
    metadata: {
      apiName: "transferredDocuments",
      displayName: "transferredDocuments",
      pluralDisplayName: "transferredDocuments",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFormValidatedByEvidence = defineLink({
  apiName: "formValidatedByEvidence",
  one: {
    object: objKotobaSform,
    metadata: {
      apiName: "form",
      displayName: "form",
      pluralDisplayName: "form",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objValidationEvidence,
    metadata: {
      apiName: "evidenceRecords",
      displayName: "evidenceRecords",
      pluralDisplayName: "evidenceRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "itonamiBunshoToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "itonamiBunshoGovernedRecords",
      displayName: "itonamiBunshoGovernedRecords",
      pluralDisplayName: "itonamiBunshoGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBunshoDocument,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "itonamiBunshoToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "itonamiBunshoDomainItems",
      displayName: "itonamiBunshoDomainItems",
      pluralDisplayName: "itonamiBunshoDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBunshoDocument,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionCreateBunshoDocument = defineCreateObjectAction({
  objectType: objBunshoDocument,
  apiName: "create-bunsho-document",
  displayName: "Create Bunsho Document",
  description: "Creates a new Bunsho document with an initial heading structure and assigns a content CID.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    documentTitle: reqStr(),
    contentCid: reqStr(),
    headingCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionPromoteDocumentToDraft = defineCreateObjectAction({
  objectType: objBunshoDocument,
  apiName: "promote-document-to-draft",
  displayName: "Promote Document to Draft",
  description: "Marks a Bunsho document as draft state, enabling further edits before publication.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    documentTitle: reqStr(),
    contentCid: reqStr(),
    headingCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionInitiateCrossHostTransfer = defineCreateObjectAction({
  objectType: objCrossHostSession,
  apiName: "initiate-cross-host-transfer",
  displayName: "Initiate Cross-Host Transfer",
  description: "Starts a session to transfer document state between the current host and a target host.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    originHost: reqStr(),
    targetHost: reqStr(),
    transferProgress: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRunFormValidation = defineCreateObjectAction({
  objectType: objKotobaSform,
  apiName: "run-form-validation",
  displayName: "Run Form Validation",
  description: "Executes validation of a Kotoba S-form against stored documents and produces a validation digest.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    formName: reqStr(),
    fieldCount: reqInt(),
    isImmutable: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionArchiveStorageBackup = defineCreateObjectAction({
  objectType: objTransactionalStorage,
  apiName: "archive-storage-backup",
  displayName: "Archive Storage Backup",
  description: "Creates a new backup snapshot of the transactional storage instance for recovery purposes.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    storageBackend: reqStr(),
    backupCount: reqInt(),
    isRestartSafe: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
