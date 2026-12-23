/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material';
import { LIGHT_THEME } from '@gridsuite/commons-ui';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appMessages } from '../../../../app/config/app-messages';
import { getAppTheme } from '../../../../app/config/app-theme';
import AppTopBar, { type AppTopBarProps } from '../AppTopBar';
import { ProcessType } from '../../../../shared/api/snapshot-refiner-api';
import { APP_PATHS } from '../../../../app/router/app-paths';

const mocks = vi.hoisted(() => ({
    runDialogProps: null as {
        open: boolean;
        processType: ProcessType;
    } | null,
}));

vi.mock('../../../run-process/components/RunProcessDialog', () => ({
    RunProcessDialog: (props: { open: boolean; processType: ProcessType }) => {
        mocks.runDialogProps = props;
        return null;
    },
}));

vi.mock('../WebSocketStatusActions', () => ({
    WebSocketStatusActions: () => <div>websocket-status-actions</div>,
}));

const theme = getAppTheme(LIGHT_THEME);

function renderAppTopBar(
    userProfile: AppTopBarProps['userProfile'] = {
        sub: 'test-user',
        iss: 'test-issuer',
        aud: 'test-audience',
        exp: 0,
        iat: 0,
    },
    initialEntry = APP_PATHS.processHistory.auto
) {
    return render(
        <IntlProvider locale="en" messages={appMessages.en}>
            <MemoryRouter initialEntries={[initialEntry]}>
                <ThemeProvider theme={theme}>
                    <AppTopBar userProfile={userProfile} />
                </ThemeProvider>
            </MemoryRouter>
        </IntlProvider>
    );
}

describe('AppTopBar', () => {
    beforeEach(() => {
        mocks.runDialogProps = null;
    });
    it('switches the background and process type when sandbox mode is toggled', async () => {
        const user = userEvent.setup();
        const { container } = renderAppTopBar();
        const toolbar = container.querySelector('.MuiToolbar-root');

        expect(toolbar).not.toBeNull();
        expect(toolbar).toHaveStyle({ backgroundColor: theme.topBar.autoMode.background });
        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Auto);

        await user.click(screen.getByRole('switch'));

        expect(toolbar).toHaveStyle({ backgroundColor: theme.topBar.sandboxMode.background });
        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Manual);

        await user.click(screen.getByRole('switch'));

        expect(toolbar).toHaveStyle({ backgroundColor: theme.topBar.autoMode.background });
        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Auto);
    });

    it.each([
        [APP_PATHS.modificationsConfiguration, true],
        [APP_PATHS.sandboxModificationsConfiguration, false],
    ])('stays on the modifications configuration when toggling the sandbox mode from %s', async (path, toSandbox) => {
        const user = userEvent.setup();
        renderAppTopBar(undefined, path);

        await user.click(screen.getByRole('switch'));

        const tab = screen.getByRole('tab', { name: 'Modifications configuration' });
        expect(tab).toHaveAttribute('aria-selected', 'true');
        expect(tab).toHaveAttribute(
            'href',
            toSandbox ? APP_PATHS.sandboxModificationsConfiguration : APP_PATHS.modificationsConfiguration
        );
        expect(mocks.runDialogProps?.processType).toBe(toSandbox ? ProcessType.Manual : ProcessType.Auto);
    });

    it('does not render a toolbar when no user is authenticated', () => {
        const { container } = renderAppTopBar(null);

        expect(container.querySelector('.MuiToolbar-root')).toBeNull();
    });

    it('renders websocket status actions inside the toolbar', () => {
        renderAppTopBar();

        expect(screen.getByText('websocket-status-actions')).toBeInTheDocument();
    });

    it('passes AUTO processType on the automatic process history route', () => {
        renderAppTopBar(undefined, APP_PATHS.processHistory.auto);

        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Auto);
    });

    it('passes MANUAL processType on the manual process history route', () => {
        renderAppTopBar(undefined, APP_PATHS.processHistory.manual);

        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Manual);
    });

    it('passes MANUAL processType on a manual process summary route', () => {
        renderAppTopBar(undefined, APP_PATHS.processHistory.summary('process-123', ProcessType.Manual));

        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Manual);
    });

    it('does not match a route that only shares a prefix with a tab path', () => {
        renderAppTopBar(undefined, `${APP_PATHS.processHistory.manual}-foo`);

        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Auto);
        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
    });

    it('defaults to automatic mode without a selected tab on an unmatched route', () => {
        const { container } = renderAppTopBar(undefined, '/unmatched');
        const toolbar = container.querySelector('.MuiToolbar-root');

        expect(toolbar).toHaveStyle({ backgroundColor: theme.topBar.autoMode.background });
        expect(mocks.runDialogProps?.processType).toBe(ProcessType.Auto);
        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
    });
});
