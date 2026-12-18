/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useNotificationsListener } from '@gridsuite/commons-ui';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { useConfigurationModificationsInvalidationListener } from 'app/notifications/use-configuration-modifications-invalidation-listener';
import {
    ModificationTargetStep,
    NotificationType,
    useLazyGetConfigurationModificationsQuery,
} from 'shared/api/snapshot-refiner-api';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return { ...actual, useNotificationsListener: vi.fn() };
});

describe('configuration modification notifications', () => {
    it('reloads the subscribed list when configuration modifications change', async () => {
        let requests = 0;
        server.use(
            http.get('*/snapshot-refiner/v1/configuration/modifications', () => {
                requests += 1;
                return HttpResponse.json([]);
            })
        );
        const { wrapper } = createTestContext();
        const { result } = renderHook(
            () => {
                useConfigurationModificationsInvalidationListener();
                return useLazyGetConfigurationModificationsQuery();
            },
            { wrapper }
        );
        await act(async () => {
            await result.current[0]({ targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS }).unwrap();
        });

        const options = vi.mocked(useNotificationsListener).mock.lastCall?.[1];
        act(() => {
            options?.listenerCallbackMessage?.({
                data: JSON.stringify({ headers: { updateType: NotificationType.CONFIGURATION_MODIFICATIONS_CHANGED } }),
            } as MessageEvent);
        });
        await waitFor(() => expect(requests).toBe(2));
    });
});
