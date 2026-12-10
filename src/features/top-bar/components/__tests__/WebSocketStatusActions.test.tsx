/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationsUrlKeys, useNotificationsListener } from '@gridsuite/commons-ui';
import { appMessages } from '../../../../app/config/app-messages';
import { createTestContext } from '../../../../test-utils/create-test-context';
import { invalidateAllSnapshotRefinerQueries } from '../../../../shared/api/snapshot-refiner-api';
import { WebSocketStatusActions } from '../WebSocketStatusActions';

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return { ...actual, useNotificationsListener: vi.fn() };
});

vi.mock('../../../../shared/api/snapshot-refiner-api', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../../../shared/api/snapshot-refiner-api')>();
    return { ...actual, invalidateAllSnapshotRefinerQueries: vi.fn() };
});

describe('WebSocketStatusActions', () => {
    let listenerCallbackOnClose: (() => void) | undefined;
    let listenerCallbackOnReopen: (() => void) | undefined;

    beforeEach(() => {
        vi.clearAllMocks();
        listenerCallbackOnClose = undefined;
        listenerCallbackOnReopen = undefined;

        vi.mocked(useNotificationsListener).mockImplementation((_urlKey, options) => {
            listenerCallbackOnClose = options.listenerCallbackOnClose;
            listenerCallbackOnReopen = options.listenerCallbackOnReopen;
        });
    });

    const renderStatusActions = () => {
        const { wrapper, store } = createTestContext();
        const view = render(
            <IntlProvider locale="en" messages={appMessages.en}>
                <WebSocketStatusActions />
            </IntlProvider>,
            { wrapper }
        );
        return { ...view, store };
    };

    it('renders nothing when websocket is connected', () => {
        const { container } = renderStatusActions();

        expect(container).toBeEmptyDOMElement();
        expect(useNotificationsListener).toHaveBeenCalledWith(NotificationsUrlKeys.RT, {
            listenerCallbackOnClose: expect.any(Function),
            listenerCallbackOnReopen: expect.any(Function),
        });
    });

    it('renders the refresh button when disconnected and refreshes data on click', async () => {
        const user = userEvent.setup();
        const { store } = renderStatusActions();
        act(() => listenerCallbackOnClose?.());

        const button = screen.getByRole('button', { name: 'Refresh data' });
        expect(screen.getByTestId('SyncProblemIcon')).toBeInTheDocument();

        await user.hover(button);
        expect(await screen.findByRole('tooltip')).toHaveTextContent('Live updates unavailable');

        await user.click(button);
        expect(invalidateAllSnapshotRefinerQueries).toHaveBeenCalledExactlyOnceWith(store.dispatch);

        act(() => listenerCallbackOnReopen?.());
        expect(screen.queryByRole('button', { name: 'Refresh data' })).not.toBeInTheDocument();
    });
});
