/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { DefinitionsFromApi, OverrideResultType, TagTypesFromApi } from '@reduxjs/toolkit/query';
import { snapshotRefinerGeneratedApi, type Workspace } from './snapshot-refiner.generated';
import { SnapshotRefinerTags } from './snapshot-refiner-base-api';
import type { AppDispatch } from '../../../app/store/store';

const USER_WORKSPACE_TAG = { type: SnapshotRefinerTags.Workspace, id: 'USER' } as const;
const ACTIVE_CONFIGURATION_TAG = { type: SnapshotRefinerTags.Configuration, id: 'ACTIVE' } as const;

type GeneratedDefinitions = DefinitionsFromApi<typeof snapshotRefinerGeneratedApi>;
type Definitions = Omit<GeneratedDefinitions, 'getUserWorkspace'> & {
    // null for the response without content, when the user has no workspace
    getUserWorkspace: OverrideResultType<GeneratedDefinitions['getUserWorkspace'], Workspace | null>;
};

export const snapshotRefinerApi = snapshotRefinerGeneratedApi.enhanceEndpoints<
    TagTypesFromApi<typeof snapshotRefinerGeneratedApi>,
    Definitions
>({
    endpoints: {
        getAllProcessExecutions: {
            providesTags: [{ type: SnapshotRefinerTags.ProcessExecutions, id: 'LIST' }],
        },
        getProcessExecution: {
            providesTags: (_result, _error, queryArg) => [
                { type: SnapshotRefinerTags.ProcessExecution, id: queryArg.processUuid },
            ],
        },
        getProcessSummary: {
            providesTags: (_result, _error, queryArg) => [
                { type: SnapshotRefinerTags.ProcessExecution, id: queryArg.processUuid },
            ],
        },
        getProcessDiagnostic: {
            providesTags: (_result, _error, queryArg) => [
                { type: SnapshotRefinerTags.ProcessExecution, id: queryArg.processUuid },
            ],
        },
        // the workspace of the connected user, identified by the gateway: a user has at most one workspace
        getUserWorkspace: {
            transformResponse: (workspace: Workspace | null | undefined) => workspace ?? null,
            providesTags: [USER_WORKSPACE_TAG],
        },
        // the workspace is stored as soon as created, so that it can not be initialized again while refetched
        createWorkspace: {
            onQueryStarted: async (_queryArg, { dispatch, queryFulfilled }): Promise<void> => {
                try {
                    const { data: workspace } = await queryFulfilled;
                    await dispatch(snapshotRefinerApi.util.upsertQueryData('getUserWorkspace', undefined, workspace));
                } catch {
                    // notified by the error middleware
                }
            },
            // refreshed on failure, it may have been initialized meanwhile, from another tab for instance
            invalidatesTags: (_result, error) => (error ? [USER_WORKSPACE_TAG] : []),
        },
        deleteWorkspace: {
            onQueryStarted: async (_queryArg, { dispatch, queryFulfilled }): Promise<void> => {
                try {
                    await queryFulfilled;
                    await dispatch(snapshotRefinerApi.util.upsertQueryData('getUserWorkspace', undefined, null));
                } catch {
                    // notified by the error middleware
                }
            },
            // refreshed on failure, it may have been deleted meanwhile
            invalidatesTags: (_result, error) => (error ? [USER_WORKSPACE_TAG] : []),
        },
        getActiveConfiguration: {
            providesTags: [ACTIVE_CONFIGURATION_TAG],
        },
        // the promoted configuration is stored as soon as active, so that the workspace can not be promoted again
        promoteWorkspace: {
            onQueryStarted: async (_queryArg, { dispatch, queryFulfilled }): Promise<void> => {
                try {
                    const { data: activeConfiguration } = await queryFulfilled;
                    await dispatch(
                        snapshotRefinerApi.util.upsertQueryData(
                            'getActiveConfiguration',
                            undefined,
                            activeConfiguration
                        )
                    );
                } catch {
                    // notified by the error middleware
                }
            },
            // refreshed on failure, it may have changed since the initialization of the workspace
            invalidatesTags: (_result, error) => (error ? [ACTIVE_CONFIGURATION_TAG] : []),
        },
    },
});

export const { useGetUserWorkspaceQuery, useGetActiveConfigurationQuery } = snapshotRefinerApi;

export const invalidateProcessExecutionsLists = (dispatch: AppDispatch) =>
    dispatch(snapshotRefinerApi.util.invalidateTags([{ type: SnapshotRefinerTags.ProcessExecutions, id: 'LIST' }]));

export const invalidateProcessExecution = (dispatch: AppDispatch, executionId: string) =>
    dispatch(snapshotRefinerApi.util.invalidateTags([{ type: SnapshotRefinerTags.ProcessExecution, id: executionId }]));

export const invalidateConfigurationModifications = (dispatch: AppDispatch) =>
    dispatch(snapshotRefinerApi.util.invalidateTags([SnapshotRefinerTags.ConfigurationModifications]));

export const invalidateAllSnapshotRefinerQueries = (dispatch: AppDispatch) => {
    dispatch(snapshotRefinerApi.util.invalidateTags(Object.values(SnapshotRefinerTags)));
};
