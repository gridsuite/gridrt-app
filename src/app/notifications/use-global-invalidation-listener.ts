/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback, useState } from 'react';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { useAppDispatch } from '../store/store';
import { invalidateAllConfigQueries } from '../../shared/api/config-api';
import { invalidateAllSnapshotRefinerQueries } from '../../shared/api/snapshot-refiner-api';

/**
 * On WebSocket reconnection, invalidate only tagged RTK queries associated
 * with that WebSocket (snapshot-refiner), as backend notifications may have been missed.
 * Untagged queries are excluded since they don't rely on WebSocket notifications.
 * Update this mapping if a new WebSocket URL is added.
 */
export const useGlobalInvalidationListener = () => {
    const dispatch = useAppDispatch();
    const [disconnectedChannels, setDisconnectedChannels] = useState<Set<NotificationsUrlKeys>>(() => new Set());

    const refreshAllTaggedQueries = useCallback(() => {
        invalidateAllSnapshotRefinerQueries(dispatch);
    }, [dispatch]);

    const setChannelDisconnected = useCallback((channel: NotificationsUrlKeys, disconnected: boolean) => {
        setDisconnectedChannels((previous) => {
            if (previous.has(channel) === disconnected) {
                return previous;
            }
            const next = new Set(previous);
            if (disconnected) {
                next.add(channel);
            } else {
                next.delete(channel);
            }
            return next;
        });
    }, []);

    const onConfigClose = useCallback(() => {
        setChannelDisconnected(NotificationsUrlKeys.CONFIG, true);
    }, [setChannelDisconnected]);

    const onConfigReopen = useCallback(() => {
        setChannelDisconnected(NotificationsUrlKeys.CONFIG, false);
        invalidateAllConfigQueries(dispatch);
    }, [dispatch, setChannelDisconnected]);

    const onRtClose = useCallback(() => {
        setChannelDisconnected(NotificationsUrlKeys.RT, true);
    }, [setChannelDisconnected]);

    const onRtReopen = useCallback(() => {
        setChannelDisconnected(NotificationsUrlKeys.RT, false);
        invalidateAllSnapshotRefinerQueries(dispatch);
    }, [dispatch, setChannelDisconnected]);

    useNotificationsListener(NotificationsUrlKeys.CONFIG, {
        listenerCallbackOnClose: onConfigClose,
        listenerCallbackOnReopen: onConfigReopen,
    });

    useNotificationsListener(NotificationsUrlKeys.RT, {
        listenerCallbackOnClose: onRtClose,
        listenerCallbackOnReopen: onRtReopen,
    });

    return {
        isDisconnected: disconnectedChannels.has(NotificationsUrlKeys.RT),
        refreshAllTaggedQueries,
    };
};
