/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';
import {
    ConfigurationStatus,
    ConfigurationType,
    ModificationTargetStep,
    invalidateConfigurationModifications,
    useCreateWorkspaceModificationMutation,
    useCreateWorkspaceMutation,
    useDeleteModificationsMutation,
    useDeleteWorkspaceMutation,
    useGetActiveConfigurationQuery,
    useGetUserWorkspaceQuery,
    useLazyGetConfigurationModificationsQuery,
    useLazyGetWorkspaceModificationsQuery,
    useMoveModificationMutation,
    usePromoteWorkspaceMutation,
    type Workspace,
} from 'shared/api/snapshot-refiner-api';

const WORKSPACE_ID = '5d3f6c4e-1f0e-4c5a-9a59-2f1d7f0e6b1a';
const WORKSPACES_URL = '*/snapshot-refiner/v1/workspaces';
const ACTIVE_CONFIGURATION_URL = '*/snapshot-refiner/v1/configuration';
const WORKSPACE_MODIFICATIONS_URL = `${WORKSPACES_URL}/${WORKSPACE_ID}/configuration/modifications`;

const workspace: Workspace = {
    id: WORKSPACE_ID,
    name: 'draft',
    ownerUserId: 'user1',
    createdAt: '2026-12-21T10:00:00Z',
    configuration: {
        id: 'e0b0a2c5-0c43-4a0b-9d5c-7b3f61f6a2d4',
        type: ConfigurationType.Workspace,
        status: undefined,
        parentId: 'd9d4357c-f7e6-4446-894b-93edf5d953b4',
        workspaceId: WORKSPACE_ID,
        createdAt: '2026-12-21T10:00:00Z',
    },
};

/**
 * Serves the given workspaces of the user, one per request, the last one being kept, no content when null
 */
function serveUserWorkspace(...workspaces: (Workspace | null)[]) {
    let requests = 0;
    server.use(
        http.get(WORKSPACES_URL, () => {
            const served = workspaces[Math.min(requests, workspaces.length - 1)];
            requests += 1;
            return served ? HttpResponse.json(served) : new HttpResponse(null, { status: 204 });
        })
    );
    return () => requests;
}

const nominal = {
    id: workspace.configuration?.parentId,
    type: ConfigurationType.Nominal,
    status: ConfigurationStatus.Active,
};

/**
 * Serves the given active configurations, one per request, the last one being kept
 */
function serveActiveConfiguration(...configurations: object[]) {
    let requests = 0;
    server.use(
        http.get(ACTIVE_CONFIGURATION_URL, () => {
            const served = configurations[Math.min(requests, configurations.length - 1)];
            requests += 1;
            return HttpResponse.json(served);
        })
    );
    return () => requests;
}

describe('useGetUserWorkspaceQuery', () => {
    it('gets the workspace of the user', async () => {
        serveUserWorkspace(workspace);
        const { wrapper } = createTestContext();

        const { result } = renderHook(() => useGetUserWorkspaceQuery(), { wrapper });

        await waitFor(() => expect(result.current.data).toEqual(workspace));
    });

    it('gets null when the user has no workspace', async () => {
        serveUserWorkspace(null);
        const { wrapper } = createTestContext();

        const { result } = renderHook(() => useGetUserWorkspaceQuery(), { wrapper });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.data).toBeNull();
    });
});

describe('workspace mutations', () => {
    it('creates a workspace with its name, which becomes at once the workspace of the user', async () => {
        const workspaceRequests = serveUserWorkspace(null, workspace);
        let receivedBody: unknown;
        server.use(
            http.post(WORKSPACES_URL, async ({ request }) => {
                receivedBody = await request.json();
                return HttpResponse.json(workspace);
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ userWorkspace: useGetUserWorkspaceQuery(), creation: useCreateWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.userWorkspace.isSuccess).toBe(true));
        expect(result.current.userWorkspace.data).toBeNull();

        let created: Workspace | undefined;
        await act(async () => {
            created = await result.current.creation[0]({ workspaceCreation: { name: 'draft' } }).unwrap();
        });

        expect(receivedBody).toEqual({ name: 'draft' });
        expect(created).toEqual(workspace);
        await waitFor(() => expect(result.current.userWorkspace.data).toEqual(workspace));
        expect(workspaceRequests()).toBe(1);
    });

    it('refreshes the workspace of the user when its creation fails', async () => {
        const workspaceRequests = serveUserWorkspace(null, workspace);
        server.use(http.post(WORKSPACES_URL, () => HttpResponse.json({ status: 500 }, { status: 500 })));
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ userWorkspace: useGetUserWorkspaceQuery(), creation: useCreateWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.userWorkspace.isSuccess).toBe(true));

        await act(async () => {
            await expect(
                result.current.creation[0]({ workspaceCreation: { name: 'draft' } }).unwrap()
            ).rejects.toMatchObject({ status: 500 });
        });

        await waitFor(() => expect(result.current.userWorkspace.data).toEqual(workspace));
        expect(workspaceRequests()).toBe(2);
    });

    it.each([
        [404, 'No active NOMINAL configuration to create the workspace from'],
        [400, 'The workspace name is mandatory'],
    ])('rejects the creation of a workspace on a %s error', async (status, detail) => {
        server.use(http.post(WORKSPACES_URL, () => HttpResponse.json({ status, detail }, { status })));
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useCreateWorkspaceMutation(), { wrapper });

        await act(async () => {
            await expect(result.current[0]({ workspaceCreation: { name: 'draft' } }).unwrap()).rejects.toMatchObject({
                status,
            });
        });
    });

    it('deletes the workspace, the user having at once no workspace', async () => {
        const workspaceRequests = serveUserWorkspace(workspace, null);
        let deletedUrl: string | undefined;
        server.use(
            http.delete(`${WORKSPACES_URL}/:workspaceId`, ({ request }) => {
                deletedUrl = new URL(request.url).pathname;
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ userWorkspace: useGetUserWorkspaceQuery(), deletion: useDeleteWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.userWorkspace.data).toEqual(workspace));

        await act(async () => {
            await result.current.deletion[0]({ workspaceId: WORKSPACE_ID }).unwrap();
        });

        expect(deletedUrl).toBe(`/api/gateway/snapshot-refiner/v1/workspaces/${WORKSPACE_ID}`);
        await waitFor(() => expect(result.current.userWorkspace.data).toBeNull());
        expect(workspaceRequests()).toBe(1);
    });

    it('rejects the deletion of a workspace another configuration depends on, then refreshes it', async () => {
        const workspaceRequests = serveUserWorkspace(workspace);
        server.use(
            http.delete(`${WORKSPACES_URL}/:workspaceId`, () =>
                HttpResponse.json(
                    {
                        status: 409,
                        detail: 'The workspace can not be deleted: another configuration depends on its configuration',
                    },
                    { status: 409 }
                )
            )
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ userWorkspace: useGetUserWorkspaceQuery(), deletion: useDeleteWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.userWorkspace.data).toEqual(workspace));

        await act(async () => {
            await expect(result.current.deletion[0]({ workspaceId: WORKSPACE_ID }).unwrap()).rejects.toMatchObject({
                status: 409,
            });
        });

        await waitFor(() => expect(workspaceRequests()).toBe(2));
        expect(result.current.userWorkspace.data).toEqual(workspace);
    });

    it('promotes the workspace, its new configuration becoming at once the active one', async () => {
        const promoted = {
            ...workspace.configuration,
            id: 'f3c1',
            type: ConfigurationType.Nominal,
            status: ConfigurationStatus.Active,
            workspaceId: undefined,
        };
        const activeConfigurationRequests = serveActiveConfiguration(nominal);
        let promotedUrl: string | undefined;
        server.use(
            http.post(`${WORKSPACES_URL}/:workspaceId/promotion`, ({ request }) => {
                promotedUrl = new URL(request.url).pathname;
                return HttpResponse.json(promoted);
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ activeConfiguration: useGetActiveConfigurationQuery(), promotion: usePromoteWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.activeConfiguration.data).toEqual(nominal));

        let response: unknown;
        await act(async () => {
            response = await result.current.promotion[0]({ workspaceId: WORKSPACE_ID }).unwrap();
        });

        expect(promotedUrl).toBe(`/api/gateway/snapshot-refiner/v1/workspaces/${WORKSPACE_ID}/promotion`);
        expect(response).toEqual(promoted);
        await waitFor(() => expect(result.current.activeConfiguration.data).toEqual(promoted));
        expect(activeConfigurationRequests()).toBe(1);
    });

    it('rejects the promotion once the active configuration has changed, then refreshes it', async () => {
        const changed = { ...nominal, id: 'a8b2' };
        const activeConfigurationRequests = serveActiveConfiguration(nominal, changed);
        server.use(
            http.post(`${WORKSPACES_URL}/:workspaceId/promotion`, () =>
                HttpResponse.json(
                    {
                        status: 409,
                        detail: 'The workspace can not be promoted: the active NOMINAL configuration has changed since its creation',
                    },
                    { status: 409 }
                )
            )
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => ({ activeConfiguration: useGetActiveConfigurationQuery(), promotion: usePromoteWorkspaceMutation() }),
            { wrapper }
        );
        await waitFor(() => expect(result.current.activeConfiguration.data).toEqual(nominal));

        await act(async () => {
            await expect(result.current.promotion[0]({ workspaceId: WORKSPACE_ID }).unwrap()).rejects.toMatchObject({
                status: 409,
            });
        });

        await waitFor(() => expect(result.current.activeConfiguration.data).toEqual(changed));
        expect(activeConfigurationRequests()).toBe(2);
    });
});

describe('workspace modifications', () => {
    it.each(Object.values(ModificationTargetStep))('gets the modifications of the step %s', async (targetStep) => {
        const modifications = [{ uuid: 'a1', type: 'SUBSTATION_CREATION' }];
        let receivedUrl: URL | undefined;
        server.use(
            http.get(WORKSPACE_MODIFICATIONS_URL, ({ request }) => {
                receivedUrl = new URL(request.url);
                return HttpResponse.json(modifications);
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useLazyGetWorkspaceModificationsQuery(), { wrapper });

        await act(async () => {
            await result.current[0]({ workspaceId: WORKSPACE_ID, targetStep });
        });

        expect(receivedUrl?.searchParams.get('targetStep')).toBe(targetStep);
        expect(result.current[1].currentData).toEqual(modifications);
    });

    it.each(Object.values(ModificationTargetStep))(
        'appends the modification DTO to the step %s of the workspace',
        async (targetStep) => {
            let receivedUrl: URL | undefined;
            let receivedBody: unknown;
            server.use(
                http.post(WORKSPACE_MODIFICATIONS_URL, async ({ request }) => {
                    receivedUrl = new URL(request.url);
                    receivedBody = await request.json();
                    return new HttpResponse(null, { status: 200 });
                })
            );
            const { wrapper } = createTestContext();
            const { result } = renderHook(() => useCreateWorkspaceModificationMutation(), { wrapper });
            const body = {
                type: 'SUBSTATION_CREATION',
                name: 'New substation',
            };

            await act(async () => {
                await result.current[0]({ workspaceId: WORKSPACE_ID, targetStep, body }).unwrap();
            });

            expect(receivedUrl?.searchParams.get('targetStep')).toBe(targetStep);
            expect(receivedBody).toEqual(body);
        }
    );

    it('rejects the modification when the server returns an error', async () => {
        server.use(
            http.post(WORKSPACE_MODIFICATIONS_URL, () => HttpResponse.json('Invalid modification', { status: 400 }))
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useCreateWorkspaceModificationMutation(), { wrapper });

        await act(async () => {
            await expect(
                result.current[0]({
                    workspaceId: WORKSPACE_ID,
                    targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
                    body: { type: 'SUBSTATION_CREATION' },
                }).unwrap()
            ).rejects.toMatchObject({ status: 400 });
        });
    });
});

describe('configuration modification mutations', () => {
    it('refetches the active step and clears inactive cached steps on invalidation', async () => {
        const requests: string[] = [];
        server.use(
            http.get('*/snapshot-refiner/v1/configuration/modifications', ({ request }) => {
                requests.push(new URL(request.url).searchParams.get('targetStep') ?? '');
                return HttpResponse.json([]);
            })
        );
        const { wrapper, store } = createTestContext();
        const { result } = renderHook(() => useLazyGetConfigurationModificationsQuery(), { wrapper });
        const first = ModificationTargetStep.ESTIM_MODIFICATIONS;
        const second = ModificationTargetStep.LOADFLOW_MODIFICATIONS;

        await act(async () => {
            await result.current[0]({ targetStep: first }).unwrap();
        });
        await act(async () => {
            await result.current[0]({ targetStep: second }).unwrap();
        });
        act(() => {
            invalidateConfigurationModifications(store.dispatch);
        });
        await waitFor(() => expect(requests).toEqual([first, second, second]));

        await act(async () => {
            await result.current[0]({ targetStep: first }, true).unwrap();
        });
        expect(requests).toEqual([first, second, second, first]);
    });

    it('refetches the modifications of the workspace on invalidation', async () => {
        let requests = 0;
        server.use(
            http.get(WORKSPACE_MODIFICATIONS_URL, () => {
                requests += 1;
                return HttpResponse.json([]);
            })
        );
        const { wrapper, store } = createTestContext();
        const { result } = renderHook(() => useLazyGetWorkspaceModificationsQuery(), { wrapper });

        await act(async () => {
            await result.current[0]({
                workspaceId: WORKSPACE_ID,
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            }).unwrap();
        });
        act(() => {
            invalidateConfigurationModifications(store.dispatch);
        });

        await waitFor(() => expect(requests).toBe(2));
    });

    it('refetches after a deletion when the notification arrives before its response', async () => {
        let requests = 0;
        let finishDeletion: (() => void) | undefined;
        const deletionPending = new Promise<void>((resolve) => {
            finishDeletion = resolve;
        });
        server.use(
            http.get(WORKSPACE_MODIFICATIONS_URL, () => {
                requests += 1;
                return HttpResponse.json([]);
            }),
            http.delete(WORKSPACE_MODIFICATIONS_URL, async () => {
                await deletionPending;
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper, store } = createTestContext();
        const { result } = renderHook(
            () => ({
                list: useLazyGetWorkspaceModificationsQuery(),
                delete: useDeleteModificationsMutation()[0],
            }),
            { wrapper }
        );
        await act(async () => {
            await result.current.list[0]({
                workspaceId: WORKSPACE_ID,
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            }).unwrap();
        });
        let deletion: ReturnType<typeof result.current.delete>;
        act(() => {
            deletion = result.current.delete({ workspaceId: WORKSPACE_ID, uuids: ['first'] });
            invalidateConfigurationModifications(store.dispatch);
        });
        expect(requests).toBe(1);
        await act(async () => {
            finishDeletion?.();
            await deletion.unwrap();
        });
        await waitFor(() => expect(requests).toBe(2));
    });

    it('deletes only the selected UUIDs without a target step', async () => {
        let receivedUrl: URL | undefined;
        server.use(
            http.delete(WORKSPACE_MODIFICATIONS_URL, ({ request }) => {
                receivedUrl = new URL(request.url);
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useDeleteModificationsMutation(), { wrapper });
        await act(async () => {
            await result.current[0]({ workspaceId: WORKSPACE_ID, uuids: ['first', 'second'] }).unwrap();
        });
        expect(receivedUrl?.searchParams.has('targetStep')).toBe(false);
        expect(receivedUrl?.searchParams.getAll('uuids')).toEqual(['first,second']);
    });

    it.each(Object.values(ModificationTargetStep))('persists a move within step %s', async (targetStep) => {
        const modificationMoveInfos = {
            modificationUuid: '00000000-0000-0000-0000-000000000001',
            sourceCompositeUuid: '00000000-0000-0000-0000-000000000002',
            targetCompositeUuid: '00000000-0000-0000-0000-000000000003',
            insertBeforeUuid: null,
        };
        let receivedUrl: URL | undefined;
        let receivedBody: unknown;
        server.use(
            http.put(`${WORKSPACE_MODIFICATIONS_URL}/move`, async ({ request }) => {
                receivedUrl = new URL(request.url);
                receivedBody = await request.json();
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useMoveModificationMutation(), { wrapper });
        await act(async () => {
            await result.current[0]({ workspaceId: WORKSPACE_ID, targetStep, modificationMoveInfos }).unwrap();
        });
        expect(receivedUrl?.searchParams.get('targetStep')).toBe(targetStep);
        expect(receivedBody).toEqual(modificationMoveInfos);
    });

    it('rejects a failed delete mutation', async () => {
        server.use(
            http.delete(WORKSPACE_MODIFICATIONS_URL, () => HttpResponse.json('Deletion failed', { status: 500 }))
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useDeleteModificationsMutation(), { wrapper });

        await act(async () => {
            await expect(
                result.current[0]({ workspaceId: WORKSPACE_ID, uuids: ['first'] }).unwrap()
            ).rejects.toMatchObject({ status: 500 });
        });
    });

    it('rejects a failed move mutation', async () => {
        server.use(
            http.put(`${WORKSPACE_MODIFICATIONS_URL}/move`, () => HttpResponse.json('Move failed', { status: 500 }))
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useMoveModificationMutation(), { wrapper });

        await act(async () => {
            await expect(
                result.current[0]({
                    workspaceId: WORKSPACE_ID,
                    targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
                    modificationMoveInfos: { modificationUuid: '00000000-0000-0000-0000-000000000001' },
                }).unwrap()
            ).rejects.toMatchObject({ status: 500 });
        });
    });
});
