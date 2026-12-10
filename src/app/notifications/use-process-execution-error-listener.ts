/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import {
    NotificationsUrlKeys,
    parseError,
    snackWithFallback,
    useNotificationsListener,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { isProcessExecutionUpdateNotification, NotificationType, ProcessType } from 'shared/api/snapshot-refiner-api';
import { useStableUserProfile } from 'features/authentication/hooks/use-stable-user-profile';

export const useProcessExecutionErrorListener = () => {
    const { snackError } = useSnackMessage();
    const currentUserId = useStableUserProfile()?.sub;

    const displayExecutionError = useCallback(
        (event: MessageEvent) => {
            const eventData = JSON.parse(event.data);
            if (
                !isProcessExecutionUpdateNotification(eventData) ||
                eventData.headers.updateType !== NotificationType.EXECUTION_FAILED
            ) {
                return;
            }
            const { headers } = eventData;
            const isAutoExecution = headers.processType === ProcessType.Auto;
            const isCurrentUserManualExecution =
                headers.processType === ProcessType.Manual &&
                Boolean(currentUserId) &&
                headers.userId === currentUserId;

            if (isAutoExecution || isCurrentUserManualExecution) {
                snackWithFallback(snackError, parseError(headers.error ?? ''), {
                    headerId: 'processExecutionError',
                });
            }
        },
        [snackError, currentUserId]
    );

    useNotificationsListener(NotificationsUrlKeys.RT, { listenerCallbackMessage: displayExecutionError });
};
