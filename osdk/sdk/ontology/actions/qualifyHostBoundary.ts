import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace qualifyHostBoundary {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    consentPolicy: {
      displayName: 'ConsentPolicy';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
    hostType: {
      displayName: 'HostType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isQualified: {
      displayName: 'IsQualified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    qualifiedAt: {
      displayName: 'QualifiedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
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
   * Runs qualification checks against a host boundary and records the result.
   */
  export interface Params {
    readonly consentPolicy: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hostType: ActionParam.PrimitiveType<'string'>;

    readonly isQualified: ActionParam.PrimitiveType<'boolean'>;

    readonly qualifiedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Runs qualification checks against a host boundary and records the result.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: qualifyHostBoundary.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<qualifyHostBoundary.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Runs qualification checks against a host boundary and records the result.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} consentPolicy
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} hostType
 * @param {ActionParam.PrimitiveType<"boolean">} isQualified
 * @param {ActionParam.PrimitiveType<"timestamp">} [qualifiedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface qualifyHostBoundary extends ActionDefinition<qualifyHostBoundary.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'qualifyHostBoundary';
    description: 'Runs qualification checks against a host boundary and records the result.';
    displayName: 'Qualify Host Boundary';
    modifiedEntities: {
      HostBoundary: {
        created: true;
        modified: false;
      };
    };
    parameters: qualifyHostBoundary.ParamsDefinition;
    rid: 'ri.action.qualify-host-boundary';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'qualify-host-boundary';

    signatures: qualifyHostBoundary.Signatures;
  };
  apiName: 'qualifyHostBoundary';
  type: 'action';
  unsanitizedApiName: 'qualify-host-boundary';
  osdkMetadata: typeof $osdkMetadata;
}

export const qualifyHostBoundary: qualifyHostBoundary = {
  apiName: 'qualifyHostBoundary',
  type: 'action',
  unsanitizedApiName: 'qualify-host-boundary',
  osdkMetadata: $osdkMetadata,
};
