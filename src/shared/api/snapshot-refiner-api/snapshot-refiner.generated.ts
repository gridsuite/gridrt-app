import { snapshotRefinerBaseApi as api } from "shared/api/snapshot-refiner-api/snapshot-refiner-base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    moveModification: build.mutation<
      MoveModificationApiResponse,
      MoveModificationApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces/${queryArg.workspaceId}/configuration/modifications/move`,
        method: "PUT",
        body: queryArg.modificationMoveInfos,
        params: {
          targetStep: queryArg.targetStep,
        },
      }),
    }),
    getUserWorkspace: build.query<
      GetUserWorkspaceApiResponse,
      GetUserWorkspaceApiArg
    >({
      query: () => ({ url: `/v1/workspaces` }),
    }),
    createWorkspace: build.mutation<
      CreateWorkspaceApiResponse,
      CreateWorkspaceApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces`,
        method: "POST",
        body: queryArg.workspaceCreation,
      }),
    }),
    promoteWorkspace: build.mutation<
      PromoteWorkspaceApiResponse,
      PromoteWorkspaceApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces/${queryArg.workspaceId}/promotion`,
        method: "POST",
      }),
    }),
    deleteModifications: build.mutation<
      DeleteModificationsApiResponse,
      DeleteModificationsApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces/${queryArg.workspaceId}/configuration/modifications`,
        method: "DELETE",
        params: {
          uuids: queryArg.uuids,
        },
      }),
    }),
    importCompositeModifications: build.mutation<
      ImportCompositeModificationsApiResponse,
      ImportCompositeModificationsApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces/${queryArg.workspaceId}/configuration/modifications/import`,
        method: "POST",
        body: queryArg.body,
        params: {
          targetStep: queryArg.targetStep,
          action: queryArg.action,
        },
      }),
    }),
    runFromCase: build.mutation<RunFromCaseApiResponse, RunFromCaseApiArg>({
      query: (queryArg) => ({
        url: `/v1/run/cases/${queryArg.caseUuid}`,
        method: "POST",
        params: {
          loadflowParametersUuid: queryArg.loadflowParametersUuid,
          stateEstimationParametersUuid: queryArg.stateEstimationParametersUuid,
          processType: queryArg.processType,
        },
      }),
    }),
    deleteWorkspace: build.mutation<
      DeleteWorkspaceApiResponse,
      DeleteWorkspaceApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/workspaces/${queryArg.workspaceId}`,
        method: "DELETE",
      }),
    }),
    getProcessExecution: build.query<
      GetProcessExecutionApiResponse,
      GetProcessExecutionApiArg
    >({
      query: (queryArg) => ({ url: `/v1/process/${queryArg.processUuid}` }),
    }),
    deleteProcessExecution: build.mutation<
      DeleteProcessExecutionApiResponse,
      DeleteProcessExecutionApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/process/${queryArg.processUuid}`,
        method: "DELETE",
      }),
    }),
    getProcessSummary: build.query<
      GetProcessSummaryApiResponse,
      GetProcessSummaryApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/process/${queryArg.processUuid}/summary`,
      }),
    }),
    getProcessDiagnostic: build.query<
      GetProcessDiagnosticApiResponse,
      GetProcessDiagnosticApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/process/${queryArg.processUuid}/diagnostic`,
      }),
    }),
    getAllProcessExecutions: build.query<
      GetAllProcessExecutionsApiResponse,
      GetAllProcessExecutionsApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/process/`,
        params: {
          processType: queryArg.processType,
        },
      }),
    }),
    getActiveConfiguration: build.query<
      GetActiveConfigurationApiResponse,
      GetActiveConfigurationApiArg
    >({
      query: () => ({ url: `/v1/configuration` }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as snapshotRefinerGeneratedApi };
export type MoveModificationApiResponse = unknown;
export type MoveModificationApiArg = {
  /** Workspace UUID */
  workspaceId: string;
  /** Step of the modification to move */
  targetStep:
    | "ESTIM_MODIFICATIONS"
    | "ESTIM_FALLBACK_MODIFICATIONS"
    | "LOADFLOW_MODIFICATIONS"
    | "LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS"
    | "LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS";
  modificationMoveInfos: ModificationMoveInfos;
};
export type GetUserWorkspaceApiResponse =
  /** status 200 The workspace of the user */ Workspace;
export type GetUserWorkspaceApiArg = void;
export type CreateWorkspaceApiResponse =
  /** status 200 The created workspace */ Workspace;
export type CreateWorkspaceApiArg = {
  workspaceCreation: WorkspaceCreation;
};
export type PromoteWorkspaceApiResponse =
  /** status 200 The new active NOMINAL configuration */ Configuration;
export type PromoteWorkspaceApiArg = {
  /** Workspace UUID */
  workspaceId: string;
};
export type DeleteModificationsApiResponse = unknown;
export type DeleteModificationsApiArg = {
  /** Workspace UUID */
  workspaceId: string;
  /** Network modification UUIDs */
  uuids: string[];
};
export type ImportCompositeModificationsApiResponse = unknown;
export type ImportCompositeModificationsApiArg = {
  workspaceId: string;
  targetStep:
    | "ESTIM_MODIFICATIONS"
    | "ESTIM_FALLBACK_MODIFICATIONS"
    | "LOADFLOW_MODIFICATIONS"
    | "LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS"
    | "LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS";
  action: CompositeModificationAction;
  body: CompositeModificationImport[];
};
export type RunFromCaseApiResponse =
  /** status 200 The snapshot refinement workflow has been started */ string;
export type RunFromCaseApiArg = {
  caseUuid: string;
  loadflowParametersUuid?: string;
  stateEstimationParametersUuid?: string;
  processType: "AUTO" | "MANUAL";
};
export type DeleteWorkspaceApiResponse = unknown;
export type DeleteWorkspaceApiArg = {
  /** Workspace UUID */
  workspaceId: string;
};
export type GetProcessExecutionApiResponse =
  /** status 200 Process execution for given UUID */ ProcessExecution;
export type GetProcessExecutionApiArg = {
  /** Process execution UUID */
  processUuid: string;
};
export type DeleteProcessExecutionApiResponse =
  | /** status 200 All process execution data was successfully deleted across all servers */ ProcessExecution
  | /** status 207 Deletion request processed: one or more servers failed to delete the data */ ProcessExecution;
export type DeleteProcessExecutionApiArg = {
  /** Process execution UUID */
  processUuid: string;
};
export type GetProcessSummaryApiResponse =
  /** status 200 Process execution summary for given UUID */ ProcessExecutionSummary;
export type GetProcessSummaryApiArg = {
  /** Process execution UUID */
  processUuid: string;
};
export type GetProcessDiagnosticApiResponse =
  /** status 200 Diagnostic help for given UUID */ ProcessDiagnostic;
export type GetProcessDiagnosticApiArg = {
  /** Process execution UUID */
  processUuid: string;
};
export type GetAllProcessExecutionsApiResponse =
  /** status 200 All process executions matching the type and user */ ProcessExecution[];
export type GetAllProcessExecutionsApiArg = {
  /** processType */
  processType: "AUTO" | "MANUAL";
};
export type GetActiveConfigurationApiResponse =
  /** status 200 Active configuration */ Configuration;
export type GetActiveConfigurationApiArg = void;
export type ModificationMoveInfos = {
  /** UUID of the modification to move */
  modificationUuid: string;
  /** UUID of the composite modification containing the modification, null if it is directly in the group */
  sourceCompositeUuid?: string | null;
  /** UUID of the composite modification to move the modification into, null to move it directly in the group */
  targetCompositeUuid?: string | null;
  /** UUID of the modification before which the modification is inserted, null to append it at the end */
  insertBeforeUuid?: string | null;
};
export type Configuration = {
  id?: string;
  status?: ConfigurationStatus;
  type?: ConfigurationType;
  parentId?: string;
  workspaceId?: string;
  createdAt?: string;
  beforeEstimGroupId?: string;
  afterEstimSuccessGroupId?: string;
  afterEstimFailureGroupId?: string;
  loadflowFailureBeforeEstimGroupId?: string;
  loadflowFailureAfterEstimGroupId?: string;
};
export type Workspace = {
  id?: string;
  name?: string;
  ownerUserId?: string;
  createdAt?: string;
  configuration?: Configuration;
};
export type WorkspaceCreation = {
  name?: string;
};
export type CompositeModificationImport = {
  /** GridExplore composite UUID */
  id: string;
  /** Name of the copy, required for INSERT and ignored for SPLIT */
  name?: string;
};
export type ProcessStepExecution = {
  /** Process step execution id */
  stepUuid?: string;
  /** Process step name */
  name?: string;
  /** Process step type */
  processStepType?: ProcessStepType;
  /** Process step status */
  status?: Status;
  /** Process step started at */
  startedAt?: string;
  /** Process step completed at */
  completedAt?: string;
  /** Process step result uuid */
  resultUuid?: string | null;
  /** Result deletion status */
  resultDeletionStatus?: ResultDeletionStatus;
  /** Process step report uuid */
  reportUuid?: string | null;
};
export type ProcessExecution = {
  /** Process id */
  processUuid?: string;
  /** Case id */
  caseUuid?: string;
  /** Case name */
  caseName?: string;
  /** Case deletion status */
  caseDeletionStatus?: CaseDeletionStatus;
  /** Report id */
  reportUuid?: string;
  /** Report deletion status */
  reportDeletionStatus?: ReportDeletionStatus;
  /** Process execution status */
  status?: Status;
  /** Process execution type */
  processType?: ProcessType;
  /** Process execution started at */
  startedAt?: string;
  /** Process execution completed at */
  completedAt?: string;
  /** User id */
  userId?: string;
  /** List of process execution steps */
  executionSteps?: ProcessStepExecution[];
};
export type DefinitiveFailure = {
  /** Stage at which the process failed */
  stage: Stage;
  /** Failure reason */
  reason?: Reason;
  /** 1-based ordinal among recorded steps of the same computation type; applies only to state estimation and load flow */
  attempt?: number;
};
export type QualityIndicator = {
  /** Quality criterion type */
  type: Type;
  /** Quality criterion value */
  value: number;
  /** Quality criterion threshold */
  threshold: number;
};
export type ProcessExecutionSummary = {
  /** Process id */
  processUuid: string;
  /** Case name */
  caseName?: string;
  /** UUID of the result case */
  resultCaseUuid?: string;
  /** Process execution status */
  status: Status;
  /** Process execution started at */
  startedAt: string;
  /** Process execution completed at */
  completedAt?: string;
  /** Process business outcome */
  outcome: Outcome;
  /** Quality Level; present only when final state estimation result is available */
  qualityLevel?: number;
  /** Definitive failure details; present only when the outcome is KO */
  definitiveFailure?: DefinitiveFailure;
  /** Computations that failed before succeeding on a later attempt */
  recoveredLimitations: Limitation[];
  /** Quality indicators of the last state estimation */
  qualityIndicators: QualityIndicator[];
  /** Whether all computation results and quality data were available to assess the process */
  limitationsComplete: boolean;
};
export type ChainEntry = {
  "from-server"?: string;
  "to-server"?: string;
  method?: string;
  path?: string;
  timestamp?: string;
};
export type PowsyblWsProblemDetail = {
  title?: string;
  status?: number;
  detail?: string;
  server?: string;
  businessErrorCode?: string;
  businessErrorValues?: {
    [key: string]: any;
  };
  timestamp?: string;
  path?: string;
  traceId?: string;
  chain?: ChainEntry[];
  properties?: {
    [key: string]: any;
  };
};
export type OutOfBoundMeasurement = {
  /** Equipment id */
  equipmentId: string;
  /** Measurement type */
  measurementType: MeasurementType;
  /** Difference between the measured and the estimated values */
  differenceValue: number;
};
export type RecurrentConvergenceBus = {
  /** Bus id as reported by the state estimation */
  busId: string;
  /** Number of 'Variation de tension max' and 'Variation de phase max' messages for this bus */
  occurrences: number;
};
export type InvalidatedMeasurement = {
  /** Equipment id as reported by the state estimation */
  equipmentId: string;
  /** Measurement type; UNKNOWN when the state estimation label is not recognized */
  measurementType: MeasurementType;
};
export type ProcessDiagnostic = {
  /** Process id */
  processUuid: string;
  /** Name of the diagnosed state estimation step; absent when the process has no state estimation */
  estimationStepName?: string;
  /** Availability of the state estimation result used for the out-of-bound measurements */
  estimationResultAvailability: DataAvailability;
  /** Availability of the state estimation report used for the recurrent convergence messages and the invalidated measurements */
  estimationReportAvailability: DataAvailability;
  /** Measurements with the largest out-of-bound differences, sorted by decreasing absolute difference */
  largestOutOfBoundMeasurements: OutOfBoundMeasurement[];
  /** Buses frequently reported in the state estimation convergence traces, sorted by decreasing occurrences */
  recurrentConvergenceBuses: RecurrentConvergenceBus[];
  /** Measurements invalidated as erroneous by the state estimation, sorted by equipment id and measurement type */
  invalidatedMeasurements: InvalidatedMeasurement[];
};
export enum ConfigurationStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
}
export enum ConfigurationType {
  Nominal = "NOMINAL",
  Workspace = "WORKSPACE",
}
export enum CompositeModificationAction {
  Split = "SPLIT",
  Insert = "INSERT",
}
export enum CaseDeletionStatus {
  None = "NONE",
  Failed = "FAILED",
  Successful = "SUCCESSFUL",
  NothingToDelete = "NOTHING_TO_DELETE",
}
export enum ReportDeletionStatus {
  None = "NONE",
  Failed = "FAILED",
  Successful = "SUCCESSFUL",
  NothingToDelete = "NOTHING_TO_DELETE",
}
export enum Status {
  Scheduled = "SCHEDULED",
  Running = "RUNNING",
  Completed = "COMPLETED",
  Failed = "FAILED",
}
export enum ProcessType {
  Auto = "AUTO",
  Manual = "MANUAL",
}
export enum ProcessStepType {
  LoadFlow = "LOAD_FLOW",
  StateEstimation = "STATE_ESTIMATION",
  CaseSaving = "CASE_SAVING",
  NetworkModification = "NETWORK_MODIFICATION",
}
export enum ResultDeletionStatus {
  None = "NONE",
  Failed = "FAILED",
  Successful = "SUCCESSFUL",
  NothingToDelete = "NOTHING_TO_DELETE",
}
export enum Outcome {
  Running = "RUNNING",
  Ok = "OK",
  Ko = "KO",
  Unknown = "UNKNOWN",
}
export enum Stage {
  NetworkModification = "NETWORK_MODIFICATION",
  StateEstimation = "STATE_ESTIMATION",
  LoadFlow = "LOAD_FLOW",
  FinalSave = "FINAL_SAVE",
  Unknown = "UNKNOWN",
}
export enum Reason {
  Divergence = "DIVERGENCE",
  ComputationFailed = "COMPUTATION_FAILED",
  TechnicalError = "TECHNICAL_ERROR",
}
export enum Limitation {
  StateEstimation = "STATE_ESTIMATION",
  LoadFlow = "LOAD_FLOW",
}
export enum Type {
  Unknown = "UNKNOWN",
  TauxObs = "TAUX_OBS",
  RedondanceAct = "REDONDANCE_ACT",
  RedondanceRea = "REDONDANCE_REA",
  InjPerdues = "INJ_PERDUES",
  TelemesuresInv = "TELEMESURES_INV",
  TelemesuresCrit = "TELEMESURES_CRIT",
  EcartsHn = "ECARTS_HN",
  NbIter = "NB_ITER",
  TransitsPerdus = "TRANSITS_PERDUS",
}
export enum DataAvailability {
  Available = "AVAILABLE",
  Unavailable = "UNAVAILABLE",
}
export enum MeasurementType {
  Tension = "TENSION",
  TransActOr = "TRANS_ACT_OR",
  TransActEx = "TRANS_ACT_EX",
  TransReaOr = "TRANS_REA_OR",
  TransReaEx = "TRANS_REA_EX",
  InjAct = "INJ_ACT",
  InjRea = "INJ_REA",
  PuissHvdc = "PUISS_HVDC",
  Unknown = "UNKNOWN",
}
export const {
  useMoveModificationMutation,
  useGetUserWorkspaceQuery,
  useCreateWorkspaceMutation,
  usePromoteWorkspaceMutation,
  useDeleteModificationsMutation,
  useImportCompositeModificationsMutation,
  useRunFromCaseMutation,
  useDeleteWorkspaceMutation,
  useGetProcessExecutionQuery,
  useDeleteProcessExecutionMutation,
  useGetProcessSummaryQuery,
  useGetProcessDiagnosticQuery,
  useGetAllProcessExecutionsQuery,
  useGetActiveConfigurationQuery,
} = injectedRtkApi;
