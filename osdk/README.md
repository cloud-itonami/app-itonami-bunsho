<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-bunsho — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-bunsho-v1`
- **Display Name**: Itonami Bunsho Document Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `itonamiBunshoToRepositoryAnchor` -> `gov.RepositoryAnchor`, `itonamiBunshoToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 14 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `BunshoDocument` (PK: `entityId`) — A Kotoba S-form document managed by the Bunsho dapp, representing authored content with heading structure and CID anchoring.
- `DocumentGateway` (PK: `entityId`) — A gateway endpoint responsible for routing document read/write operations between local storage and remote hosts.
- `TransactionalStorage` (PK: `entityId`) — Local IndexedDB-backed storage component providing transactional persistence for Bunsho documents.
- `KotobaSform` (PK: `entityId`) — A Kotoba S-form specification defining the structural schema for document content and validation rules.
- `CrossHostSession` (PK: `entityId`) — A session representing document state synchronization across multiple hosts (browser, OS, Android).
- `ValidationEvidence` (PK: `entityId`) — An evidence artifact recording the outcome of a Bunsho validation run against a Kotoba S-form.
