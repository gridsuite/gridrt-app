/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export { snapshotRefinerBaseApi } from './snapshot-refiner-base-api';
export {
    ModificationTargetStep,
    useCreateModificationMutation,
    useDownloadResultCaseMutation,
    useLazyGetConfigurationModificationsQuery,
} from './snapshot-refiner-api';
export type { CreateModificationApiArg } from './snapshot-refiner-api';
export {
    useRunFromCaseMutation,
    useGetAllProcessExecutionsQuery,
    useGetProcessExecutionQuery,
    useGetProcessSummaryQuery,
    useDeleteProcessExecutionMutation,
} from './snapshot-refiner.generated';
export type {
    ProcessExecution,
    ProcessStepExecution,
    ProcessExecutionSummary,
    RunFromCaseApiArg,
    RunFromCaseApiResponse,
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
} from './snapshot-refiner.generated';
export * from './snapshot-refiner.enhanced';
export * from './snapshot-refiner.notification.type';
