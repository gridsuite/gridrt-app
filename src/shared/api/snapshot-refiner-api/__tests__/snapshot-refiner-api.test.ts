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
    ModificationTargetStep,
    invalidateConfigurationModifications,
    useCreateModificationMutation,
    useDeleteModificationsMutation,
    useLazyGetConfigurationModificationsQuery,
    useMoveModificationMutation,
} from 'shared/api/snapshot-refiner-api';

describe('useCreateModificationMutation', () => {
    it.each([
        [ModificationTargetStep.ESTIM_MODIFICATIONS, 'ESTIM_MODIFICATIONS'],
        [ModificationTargetStep.ESTIM_FALLBACK_MODIFICATIONS, 'ESTIM_FALLBACK_MODIFICATIONS'],
        [ModificationTargetStep.LOADFLOW_MODIFICATIONS, 'LOADFLOW_MODIFICATIONS'],
        [ModificationTargetStep.LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS, 'LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS'],
        [ModificationTargetStep.LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS, 'LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS'],
    ])(
        'posts the modification DTO for target step %s and returns the created UUID',
        async (targetStep, expectedTargetStep) => {
            const modificationUuid = 'd7904aaf-1c21-47cc-8e85-5f479416b3f6';
            let receivedUrl: URL | undefined;
            let receivedBody: unknown;

            server.use(
                http.post('*/snapshot-refiner/v1/configuration/modifications', async ({ request }) => {
                    receivedUrl = new URL(request.url);
                    receivedBody = await request.json();
                    return HttpResponse.json(modificationUuid);
                })
            );

            const { wrapper } = createTestContext();
            const { result } = renderHook(() => useCreateModificationMutation(), { wrapper });
            const body = { type: 'SUBSTATION_CREATION', name: 'New substation' };
            let response: string | undefined;

            await act(async () => {
                response = await result.current[0]({ targetStep, body }).unwrap();
            });

            expect(receivedUrl?.searchParams.get('targetStep')).toBe(expectedTargetStep);
            expect(receivedBody).toEqual(body);
            expect(response).toBe(modificationUuid);
        }
    );

    it('rejects when the server returns an error', async () => {
        server.use(
            http.post('*/snapshot-refiner/v1/configuration/modifications', () =>
                HttpResponse.json('Invalid modification', { status: 400 })
            )
        );

        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useCreateModificationMutation(), { wrapper });

        await act(async () => {
            await expect(
                result.current[0]({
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

    it('refetches after a deletion when the notification arrives before its response', async () => {
        let requests = 0;
        let finishDeletion: (() => void) | undefined;
        const deletionPending = new Promise<void>((resolve) => {
            finishDeletion = resolve;
        });
        server.use(
            http.get('*/snapshot-refiner/v1/configuration/modifications', () => {
                requests += 1;
                return HttpResponse.json([]);
            }),
            http.delete('*/snapshot-refiner/v1/configuration/modifications', async () => {
                await deletionPending;
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper, store } = createTestContext();
        const { result } = renderHook(
            () => ({
                list: useLazyGetConfigurationModificationsQuery(),
                delete: useDeleteModificationsMutation()[0],
            }),
            { wrapper }
        );
        await act(async () => {
            await result.current.list[0]({ targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS }).unwrap();
        });
        let deletion: ReturnType<typeof result.current.delete>;
        act(() => {
            deletion = result.current.delete({ uuids: ['first'] });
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
            http.delete('*/snapshot-refiner/v1/configuration/modifications', ({ request }) => {
                receivedUrl = new URL(request.url);
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useDeleteModificationsMutation(), { wrapper });
        await act(async () => {
            await result.current[0]({ uuids: ['first', 'second'] }).unwrap();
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
            http.put('*/snapshot-refiner/v1/configuration/modifications/move', async ({ request }) => {
                receivedUrl = new URL(request.url);
                receivedBody = await request.json();
                return new HttpResponse(null, { status: 200 });
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useMoveModificationMutation(), { wrapper });
        await act(async () => {
            await result.current[0]({ targetStep, modificationMoveInfos }).unwrap();
        });
        expect(receivedUrl?.searchParams.get('targetStep')).toBe(targetStep);
        expect(receivedBody).toEqual(modificationMoveInfos);
    });

    it('rejects a failed delete mutation', async () => {
        server.use(
            http.delete('*/snapshot-refiner/v1/configuration/modifications', () =>
                HttpResponse.json('Deletion failed', { status: 500 })
            )
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useDeleteModificationsMutation(), { wrapper });

        await act(async () => {
            await expect(result.current[0]({ uuids: ['first'] }).unwrap()).rejects.toMatchObject({ status: 500 });
        });
    });

    it('rejects a failed move mutation', async () => {
        server.use(
            http.put('*/snapshot-refiner/v1/configuration/modifications/move', () =>
                HttpResponse.json('Move failed', { status: 500 })
            )
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(() => useMoveModificationMutation(), { wrapper });

        await act(async () => {
            await expect(
                result.current[0]({
                    targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
                    modificationMoveInfos: { modificationUuid: '00000000-0000-0000-0000-000000000001' },
                }).unwrap()
            ).rejects.toMatchObject({ status: 500 });
        });
    });
});
