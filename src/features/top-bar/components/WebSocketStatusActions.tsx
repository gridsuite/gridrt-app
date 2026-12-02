/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { IconButton, Tooltip } from '@mui/material';
import { Refresh as RefreshIcon, SyncProblem as SyncProblemIcon } from '@mui/icons-material';
import { useIntl } from 'react-intl';
import { useGlobalInvalidationListener } from '../../../app/notifications/use-global-invalidation-listener';

export function WebSocketStatusActions() {
    const intl = useIntl();
    const { isDisconnected, refreshAllTaggedQueries } = useGlobalInvalidationListener();

    const websocketDisconnectedMessage = intl.formatMessage({ id: 'topBar.websocketDisconnected' });
    const refreshTaggedQueriesMessage = intl.formatMessage({ id: 'topBar.refreshTaggedQueries' });

    if (!isDisconnected) {
        return null;
    }

    return (
        <>
            <Tooltip title={websocketDisconnectedMessage}>
                <SyncProblemIcon color="error" role="img" aria-label={websocketDisconnectedMessage} />
            </Tooltip>
            <Tooltip title={refreshTaggedQueriesMessage}>
                <IconButton
                    aria-label={refreshTaggedQueriesMessage}
                    onClick={refreshAllTaggedQueries}
                    color="secondary"
                >
                    <RefreshIcon />
                </IconButton>
            </Tooltip>
        </>
    );
}
