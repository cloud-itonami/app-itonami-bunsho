import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace triggerAmuBuild {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    buildDurationMs: {
      displayName: 'BuildDurationMs';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    buildStatus: {
      displayName: 'BuildStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    buildTarget: {
      displayName: 'BuildTarget';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    completedAt: {
      displayName: 'CompletedAt';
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
    sourceFormId: {
      displayName: 'SourceFormId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
   * Initiates a new Amu selfhost compilation from a Kotoba form specification.
   */
  export interface Params {
    readonly buildDurationMs?: ActionParam.PrimitiveType<'integer'> | null;

    readonly buildStatus: ActionParam.PrimitiveType<'string'>;

    readonly buildTarget: ActionParam.PrimitiveType<'string'>;

    readonly completedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly sourceFormId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiates a new Amu selfhost compilation from a Kotoba form specification.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: triggerAmuBuild.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<triggerAmuBuild.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Initiates a new Amu selfhost compilation from a Kotoba form specification.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [buildDurationMs]
 * @param {ActionParam.PrimitiveType<"string">} buildStatus
 * @param {ActionParam.PrimitiveType<"string">} buildTarget
 * @param {ActionParam.PrimitiveType<"timestamp">} [completedAt]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} sourceFormId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface triggerAmuBuild extends ActionDefinition<triggerAmuBuild.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'triggerAmuBuild';
    description: 'Initiates a new Amu selfhost compilation from a Kotoba form specification.';
    displayName: 'Trigger Amu Build';
    modifiedEntities: {
      AmuSelfhostBuild: {
        created: true;
        modified: false;
      };
    };
    parameters: triggerAmuBuild.ParamsDefinition;
    rid: 'ri.action.trigger-amu-build';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'trigger-amu-build';

    signatures: triggerAmuBuild.Signatures;
  };
  apiName: 'triggerAmuBuild';
  type: 'action';
  unsanitizedApiName: 'trigger-amu-build';
  osdkMetadata: typeof $osdkMetadata;
}

export const triggerAmuBuild: triggerAmuBuild = {
  apiName: 'triggerAmuBuild',
  type: 'action',
  unsanitizedApiName: 'trigger-amu-build',
  osdkMetadata: $osdkMetadata,
};
