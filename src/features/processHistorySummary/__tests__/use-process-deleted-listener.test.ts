/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { renderHook } from '@testing-library/react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationType } from 'shared/api/snapshot-refiner-api';
import { useProcessDeletedListener } from '../hooks/use-process-deleted-listener';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    useNotificationsListener: vi.fn(),
}));

const notification = (updateType: NotificationType, executionId: string) =>
    ({ data: JSON.stringify({ headers: { updateType, executionId } }) }) as MessageEvent;

describe('useProcessDeletedListener', () => {
    let listenerCallbackMessage: ((event: MessageEvent) => void) | undefined;

    beforeEach(() => {
        vi.clearAllMocks();
        listenerCallbackMessage = undefined;
        vi.mocked(useNotificationsListener).mockImplementation((_urlKey, options) => {
            listenerCallbackMessage = options.listenerCallbackMessage;
        });
    });

    it('listens to the RT notifications channel', () => {
        renderHook(() => useProcessDeletedListener('process-123', vi.fn()));

        expect(useNotificationsListener).toHaveBeenCalledWith(NotificationsUrlKeys.RT, {
            listenerCallbackMessage: expect.any(Function),
        });
    });

    it('calls onDeleted when the displayed process is deleted', () => {
        const onDeleted = vi.fn();
        renderHook(() => useProcessDeletedListener('process-123', onDeleted));

        listenerCallbackMessage?.(notification(NotificationType.EXECUTION_DELETED, 'process-123'));

        expect(onDeleted).toHaveBeenCalledTimes(1);
    });

    it('ignores the deletion of another process', () => {
        const onDeleted = vi.fn();
        renderHook(() => useProcessDeletedListener('process-123', onDeleted));

        listenerCallbackMessage?.(notification(NotificationType.EXECUTION_DELETED, 'process-456'));

        expect(onDeleted).not.toHaveBeenCalled();
    });

    it('ignores other notifications of the displayed process', () => {
        const onDeleted = vi.fn();
        renderHook(() => useProcessDeletedListener('process-123', onDeleted));

        listenerCallbackMessage?.(notification(NotificationType.EXECUTION_UPDATED, 'process-123'));
        listenerCallbackMessage?.(notification(NotificationType.EXECUTION_FAILED, 'process-123'));

        expect(onDeleted).not.toHaveBeenCalled();
    });
});
