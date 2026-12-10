/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { renderHook } from '@testing-library/react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestContext } from 'test-utils/create-test-context';
import {
    invalidateAllSnapshotRefinerQueries,
    invalidateProcessExecution,
    invalidateProcessExecutionsLists,
} from 'shared/api/snapshot-refiner-api';
import { useProcessInvalidationsListener } from 'app/notifications/use-process-invalidation-listener';

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('shared/api/snapshot-refiner-api')>();
    return {
        ...actual,
        invalidateAllSnapshotRefinerQueries: vi.fn(),
        invalidateProcessExecution: vi.fn(),
        invalidateProcessExecutionsLists: vi.fn(),
    };
});

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return { ...actual, useNotificationsListener: vi.fn() };
});

describe('useProcessInvalidationsListener', () => {
    let listenerCallbackMessage: ((event: MessageEvent) => void) | undefined;
    let listenerCallbackOnReopen: (() => void) | undefined;

    const renderListener = () => {
        const { wrapper, store } = createTestContext();
        const hook = renderHook(() => useProcessInvalidationsListener(), { wrapper });
        return { ...hook, store };
    };

    beforeEach(() => {
        vi.clearAllMocks();
        listenerCallbackMessage = undefined;
        listenerCallbackOnReopen = undefined;

        vi.mocked(useNotificationsListener).mockImplementation((_urlKey, options) => {
            listenerCallbackMessage = options.listenerCallbackMessage;
            listenerCallbackOnReopen = options.listenerCallbackOnReopen;
        });
    });

    it('registers process notifications on the RT channel', () => {
        renderListener();

        expect(useNotificationsListener).toHaveBeenCalledWith(NotificationsUrlKeys.RT, {
            listenerCallbackMessage: expect.any(Function),
            listenerCallbackOnReopen: expect.any(Function),
        });
        expect(invalidateProcessExecutionsLists).not.toHaveBeenCalled();
        expect(invalidateProcessExecution).not.toHaveBeenCalled();
        expect(invalidateAllSnapshotRefinerQueries).not.toHaveBeenCalled();
    });

    it('invalidates process lists and the changed execution for valid update notifications', () => {
        const { store } = renderListener();

        listenerCallbackMessage?.({
            data: JSON.stringify({ headers: { updateType: 'EXECUTION_UPDATED', executionId: 'execution-1' } }),
        } as MessageEvent);

        expect(invalidateProcessExecutionsLists).toHaveBeenCalledExactlyOnceWith(store.dispatch);
        expect(invalidateProcessExecution).toHaveBeenCalledExactlyOnceWith(store.dispatch, 'execution-1');
    });

    it('invalidates all snapshot refiner queries when the RT connection reopens', () => {
        const { store } = renderListener();

        listenerCallbackOnReopen?.();

        expect(invalidateAllSnapshotRefinerQueries).toHaveBeenCalledExactlyOnceWith(store.dispatch);
    });
});
