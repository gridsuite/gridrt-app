/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { NetworkModificationMetadata } from '@gridsuite/commons-ui';
import { snapshotRefinerBaseApi, SnapshotRefinerTags } from './snapshot-refiner-base-api';
import { ProcessType } from './snapshot-refiner.generated';

// maps backend type "ModificationTargetStep"
export enum ModificationTargetStep {
    ESTIM_MODIFICATIONS = 'ESTIM_MODIFICATIONS',
    ESTIM_FALLBACK_MODIFICATIONS = 'ESTIM_FALLBACK_MODIFICATIONS',
    LOADFLOW_MODIFICATIONS = 'LOADFLOW_MODIFICATIONS',
    LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS = 'LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS',
    LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS = 'LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS',
}

export type RunSnapshotRefinerApiResponse = string;
export type RunSnapshotRefinerApiArg = {
    caseFile: File;
    processType: ProcessType;
};

export type WorkspaceApiArg = {
    workspaceId: string;
};

export type GetWorkspaceModificationsApiArg = WorkspaceApiArg & {
    targetStep: ModificationTargetStep;
};

export type CreateWorkspaceModificationApiArg = GetWorkspaceModificationsApiArg & {
    body: Record<string, unknown>;
};

export type DownloadResultCaseApiArg = {
    processUuid: string;
    fileNameInput: string;
};

const injectedRtkApi = snapshotRefinerBaseApi.injectEndpoints({
    endpoints: (build) => ({
        getConfigurationModifications: build.query<
            NetworkModificationMetadata[],
            { targetStep: ModificationTargetStep }
        >({
            providesTags: [SnapshotRefinerTags.ConfigurationModifications],
            query: ({ targetStep }) => ({
                url: '/v1/configuration/modifications',
                params: { targetStep },
            }),
        }),
        getWorkspaceModifications: build.query<NetworkModificationMetadata[], GetWorkspaceModificationsApiArg>({
            // refreshed by the notification of the changes of the modifications of any configuration, a workspace included
            providesTags: [SnapshotRefinerTags.ConfigurationModifications],
            query: ({ workspaceId, targetStep }) => ({
                url: `/v1/workspaces/${workspaceId}/configuration/modifications`,
                params: { targetStep },
            }),
        }),
        createWorkspaceModification: build.mutation<void, CreateWorkspaceModificationApiArg>({
            query: ({ workspaceId, targetStep, body }) => ({
                url: `/v1/workspaces/${workspaceId}/configuration/modifications`,
                method: 'POST',
                params: { targetStep },
                body,
            }),
        }),
        runSnapshotRefiner: build.mutation<RunSnapshotRefinerApiResponse, RunSnapshotRefinerApiArg>({
            query: ({ caseFile, processType }) => {
                const formData = new FormData();
                formData.append('caseFile', caseFile);
                return {
                    url: '/v1/run',
                    method: 'POST',
                    params: { processType },
                    body: formData,
                };
            },
        }),
        downloadResultCase: build.mutation<string, DownloadResultCaseApiArg>({
            query: ({ processUuid, fileNameInput }) => ({
                url: `/v1/process/${processUuid}/result-case`,
                // the file is saved here so that only its name, and not the blob, ends up in the store
                responseHandler: async (response) => {
                    if (!response.ok) {
                        return response.text();
                    }
                    // Use user input, and concat with the case format (e.g. xiidm) and compression (e.g. gz) extensions from the server filename.
                    // Ex: user input = "myCase", serverFilename = "case.xiidm.gz" => myCase.xiidm.gz
                    const serverFilename = /filename="?([^";]+)"?/.exec(
                        response.headers.get('Content-Disposition') ?? ''
                    )?.[1];
                    const extensionParts = serverFilename?.split('.').slice(1);
                    // keep the 2 last extensions, at most (ex: xiidm.gz)
                    const extensions = extensionParts
                        ?.slice(/^(zip|gz)$/i.test(extensionParts.at(-1) ?? '') ? -2 : -1)
                        .join('.');
                    const fileName = extensions ? `${fileNameInput}.${extensions}` : fileNameInput;

                    const url = URL.createObjectURL(await response.blob());
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = fileName;
                    link.click();
                    URL.revokeObjectURL(url);
                    return fileName;
                },
            }),
        }),
    }),
});

export const {
    useRunSnapshotRefinerMutation,
    useDownloadResultCaseMutation,
    useLazyGetConfigurationModificationsQuery,
    useLazyGetWorkspaceModificationsQuery,
    useCreateWorkspaceModificationMutation,
} = injectedRtkApi;
