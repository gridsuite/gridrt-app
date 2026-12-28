/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export { snapshotRefinerBaseApi } from './snapshot-refiner-base-api';
export {
    ModificationTargetStep,
    useRunSnapshotRefinerMutation,
    useDownloadResultCaseMutation,
    useLazyGetConfigurationModificationsQuery,
    useLazyGetWorkspaceModificationsQuery,
    useCreateWorkspaceModificationMutation,
} from './snapshot-refiner-api';
export type {
    CreateWorkspaceModificationApiArg,
    RunSnapshotRefinerApiResponse,
    RunSnapshotRefinerApiArg,
} from './snapshot-refiner-api';
export {
    useCreateWorkspaceMutation,
    useDeleteWorkspaceMutation,
    usePromoteWorkspaceMutation,
    useGetAllProcessExecutionsQuery,
    useGetProcessExecutionQuery,
    useGetProcessSummaryQuery,
    useGetProcessDiagnosticQuery,
    useDeleteProcessExecutionMutation,
} from './snapshot-refiner.generated';
export type {
    Configuration,
    Workspace,
    ProcessExecution,
    ProcessStepExecution,
    ProcessExecutionSummary,
    ProcessDiagnostic,
} from './snapshot-refiner.generated';
export {
    CaseDeletionStatus,
    ReportDeletionStatus,
    ProcessStepType,
    ProcessType,
    Status,
    Outcome,
    Stage,
    Reason,
    Limitation,
    Type as CriterionType,
    DataAvailability,
    ConfigurationStatus,
    ConfigurationType,
    useMoveModificationMutation,
    useDeleteModificationsMutation,
} from './snapshot-refiner.generated';
export * from './snapshot-refiner.enhanced';
export * from './snapshot-refiner.notification.type';
