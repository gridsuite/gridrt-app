/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import { parseError, snackWithFallback, useNotificationsListener, useSnackMessage } from '@gridsuite/commons-ui';
import { NotificationType } from 'shared/api/snapshot-refiner-api';
import { RT_NOTIFICATION_URL_KEY } from 'shared/api/ws/use-notifications-url-generator';

export const useProcessExecutionErrorListener = () => {
    const { snackError } = useSnackMessage();

    const displayExecutionError = useCallback(
        (event: MessageEvent) => {
            const eventData = JSON.parse(event.data);
            if (eventData.headers?.updateType === NotificationType.EXECUTION_FAILED) {
                snackWithFallback(snackError, parseError(eventData.headers.error ?? ''), {
                    headerId: 'processExecutionError',
                });
            }
        },
        [snackError]
    );

    useNotificationsListener(RT_NOTIFICATION_URL_KEY, { listenerCallbackMessage: displayExecutionError });
};
