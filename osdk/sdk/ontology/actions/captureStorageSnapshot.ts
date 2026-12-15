import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace captureStorageSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    capturedAt: {
      displayName: 'CapturedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    documentId: {
      displayName: 'DocumentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isTransactional: {
      displayName: 'IsTransactional';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    snapshotCid: {
      displayName: 'SnapshotCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    storageSizeBytes: {
      displayName: 'StorageSizeBytes';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Creates a point-in-time snapshot of the current document state in transactional storage.
   */
  export interface Params {
    readonly capturedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly documentId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isTransactional: ActionParam.PrimitiveType<'boolean'>;

    readonly snapshotCid: ActionParam.PrimitiveType<'string'>;

    readonly storageSizeBytes?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Creates a point-in-time snapshot of the current document state in transactional storage.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: captureStorageSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<captureStorageSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Creates a point-in-time snapshot of the current document state in transactional storage.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} [capturedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"string">} documentId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} isTransactional
 * @param {ActionParam.PrimitiveType<"string">} snapshotCid
 * @param {ActionParam.PrimitiveType<"integer">} [storageSizeBytes]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface captureStorageSnapshot extends ActionDefinition<captureStorageSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'captureStorageSnapshot';
    description: 'Creates a point-in-time snapshot of the current document state in transactional storage.';
    displayName: 'Capture Storage Snapshot';
    modifiedEntities: {
      LocalStorageSnapshot: {
        created: true;
        modified: false;
      };
    };
    parameters: captureStorageSnapshot.ParamsDefinition;
    rid: 'ri.action.capture-storage-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'capture-storage-snapshot';

    signatures: captureStorageSnapshot.Signatures;
  };
  apiName: 'captureStorageSnapshot';
  type: 'action';
  unsanitizedApiName: 'capture-storage-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const captureStorageSnapshot: captureStorageSnapshot = {
  apiName: 'captureStorageSnapshot',
  type: 'action',
  unsanitizedApiName: 'capture-storage-snapshot',
  osdkMetadata: $osdkMetadata,
};
