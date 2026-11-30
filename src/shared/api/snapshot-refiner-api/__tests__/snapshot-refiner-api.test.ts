/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, renderHook } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';
import { useCreateModificationMutation } from 'shared/api/snapshot-refiner-api';

describe('useCreateModificationMutation', () => {
    it('posts the modification DTO with its target step and returns the created UUID', async () => {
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
            response = await result.current[0]({ targetStep: 'ESTIM_MODIFICATIONS', body }).unwrap();
        });

        expect(receivedUrl?.searchParams.get('targetStep')).toBe('ESTIM_MODIFICATIONS');
        expect(receivedBody).toEqual(body);
        expect(response).toBe(modificationUuid);
    });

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
                    targetStep: 'ESTIM_MODIFICATIONS',
                    body: { type: 'SUBSTATION_CREATION' },
                }).unwrap()
            ).rejects.toMatchObject({ status: 400 });
        });
    });
});
