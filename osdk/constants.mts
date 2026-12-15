export const REPO_FULL_NAME = "cloud-itonami/app-itonami-bunsho" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-bunsho-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.itonamibunsho" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiBunsho" as const;
export const ONTOLOGY_DISPLAY_NAME = "Itonami Bunsho Document Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the Itonami Bunsho document dapp, modeling document lifecycle, Kotoba S-form structure, Amu selfhost compilation, and local-first storage boundaries." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/itonami-bunsho-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "BunshoDocument": "entityId",
  "KotobaFormSpec": "entityId",
  "AmuSelfhostBuild": "entityId",
  "LocalStorageSnapshot": "entityId",
  "HostBoundary": "entityId",
  "ReleaseGate": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "publish-kotoba-form": {
    "objectType": "KotobaFormSpec",
    "primaryKey": "entityId"
  },
  "trigger-amu-build": {
    "objectType": "AmuSelfhostBuild",
    "primaryKey": "entityId"
  },
  "capture-storage-snapshot": {
    "objectType": "LocalStorageSnapshot",
    "primaryKey": "entityId"
  },
  "qualify-host-boundary": {
    "objectType": "HostBoundary",
    "primaryKey": "entityId"
  },
  "evaluate-release-gate": {
    "objectType": "ReleaseGate",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
