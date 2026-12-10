/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { isProcessExecutionUpdateNotification, NotificationType } from 'shared/api/snapshot-refiner-api';

// calls onDeleted when the given process is deleted (by this user elsewhere, or by another user)
export const useProcessDeletedListener = (processId: string | undefined, onDeleted: () => void) => {
    const onMessage = useCallback(
        (event: MessageEvent) => {
            const eventData = JSON.parse(event.data);
            if (
                isProcessExecutionUpdateNotification(eventData) &&
                eventData.headers.updateType === NotificationType.EXECUTION_DELETED &&
                eventData.headers.executionId === processId
            ) {
                onDeleted();
            }
        },
        [processId, onDeleted]
    );

    useNotificationsListener(NotificationsUrlKeys.RT, { listenerCallbackMessage: onMessage });
};
