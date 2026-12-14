/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import { LIGHT_THEME } from '@gridsuite/commons-ui';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { appMessages } from '../../../../app/config/app-messages';
import { getAppTheme } from '../../../../app/config/app-theme';
import { APP_PATHS } from '../../../../app/router/app-paths';
import { AppNavBar, navBarTabs } from '../AppNavBar';

const theme = getAppTheme(LIGHT_THEME);

function renderAppNavBar(currentTab: (typeof navBarTabs)[number], initialEntry: string) {
    return render(
        <IntlProvider locale="en" messages={appMessages.en}>
            <MemoryRouter initialEntries={[initialEntry]}>
                <ThemeProvider theme={theme}>
                    <AppNavBar currentTab={currentTab} />
                </ThemeProvider>
            </MemoryRouter>
        </IntlProvider>
    );
}

describe('AppNavBar', () => {
    it('shows the automatic history and modifications configuration tabs in auto mode', () => {
        renderAppNavBar(navBarTabs[0], APP_PATHS.processHistory.auto);

        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
        expect(screen.queryByRole('tab', { name: 'Manual process history' })).not.toBeInTheDocument();
    });

    it('selects the modifications configuration tab on its route', () => {
        renderAppNavBar(navBarTabs[2], APP_PATHS.modificationsConfiguration);

        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'true'
        );
        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
    });

    it('only shows the manual history tab in sandbox mode', () => {
        renderAppNavBar(navBarTabs[1], APP_PATHS.processHistory.manual);

        expect(screen.getByRole('tab', { name: 'Manual process history' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.queryByRole('tab', { name: 'Automatic process history' })).not.toBeInTheDocument();
        expect(screen.queryByRole('tab', { name: 'Modifications configuration' })).not.toBeInTheDocument();
    });
});
