/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { IconButton, Tooltip } from '@mui/material';
import { SyncProblem as SyncProblemIcon } from '@mui/icons-material';
import { useIntl } from 'react-intl';
import { useCallback, useState } from 'react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { useDispatch } from 'react-redux';
import { invalidateAllSnapshotRefinerQueries } from '../../../shared/api/snapshot-refiner-api';

export function WebSocketStatusActions() {
    const intl = useIntl();
    const dispatch = useDispatch();
    const [disconnected, setDisconnected] = useState<boolean>(false);

    const websocketDisconnectedMessage = intl.formatMessage({ id: 'topBar.websocketDisconnected' });
    const refreshTaggedQueriesMessage = intl.formatMessage({ id: 'topBar.refreshTaggedQueries' });

    const onRtClose = useCallback(() => {
        setDisconnected(true);
    }, [setDisconnected]);

    const onRtReopen = useCallback(() => {
        setDisconnected(false);
    }, [setDisconnected]);

    useNotificationsListener(NotificationsUrlKeys.RT, {
        listenerCallbackOnClose: onRtClose,
        listenerCallbackOnReopen: onRtReopen,
    });

    const invalidateAll = useCallback(() => invalidateAllSnapshotRefinerQueries(dispatch), [dispatch]);

    return (
        disconnected && (
            <Tooltip title={websocketDisconnectedMessage}>
                <IconButton aria-label={refreshTaggedQueriesMessage} onClick={invalidateAll}>
                    <SyncProblemIcon color="error" />
                </IconButton>
            </Tooltip>
        )
    );
}
