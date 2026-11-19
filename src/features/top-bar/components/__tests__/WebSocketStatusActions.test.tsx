/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import { appMessages } from '../../../../app/config/app-messages';
import { useGlobalInvalidationListener } from '../../../../app/notifications/use-global-invalidation-listener';
import { WebSocketStatusActions } from '../WebSocketStatusActions';

vi.mock('../../../../app/notifications/use-global-invalidation-listener', () => ({
    useGlobalInvalidationListener: vi.fn(),
}));

describe('WebSocketStatusActions', () => {
    it('renders nothing when websocket is connected', () => {
        vi.mocked(useGlobalInvalidationListener).mockReturnValue({
            isDisconnected: false,
            refreshAllTaggedQueries: vi.fn(),
        });

        const { container } = render(
            <IntlProvider locale="en" messages={appMessages.en}>
                <WebSocketStatusActions />
            </IntlProvider>
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('renders the indicator and refreshes data on click when disconnected', async () => {
        const user = userEvent.setup();
        const refreshAllTaggedQueries = vi.fn();

        vi.mocked(useGlobalInvalidationListener).mockReturnValue({
            isDisconnected: true,
            refreshAllTaggedQueries,
        });

        render(
            <IntlProvider locale="en" messages={appMessages.en}>
                <WebSocketStatusActions />
            </IntlProvider>
        );

        expect(document.querySelector('svg[aria-label="Live updates unavailable"]')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Refresh data' }));

        expect(refreshAllTaggedQueries).toHaveBeenCalledTimes(1);
    });
});
