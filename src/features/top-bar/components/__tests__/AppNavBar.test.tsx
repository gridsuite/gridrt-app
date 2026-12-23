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
import { AppNavBar, type NavBarTab, navBarTabs } from '../AppNavBar';

const theme = getAppTheme(LIGHT_THEME);

function getTab(path: string): NavBarTab {
    const tab = navBarTabs.find((navBarTab) => navBarTab.path === path);
    if (!tab) {
        throw new Error(`No nav bar tab defined for path ${path}`);
    }
    return tab;
}

function renderAppNavBar(currentTab: NavBarTab | undefined) {
    return render(
        <IntlProvider locale="en" messages={appMessages.en}>
            <MemoryRouter>
                <ThemeProvider theme={theme}>
                    <AppNavBar currentTab={currentTab} />
                </ThemeProvider>
            </MemoryRouter>
        </IntlProvider>
    );
}

describe('AppNavBar', () => {
    it('shows the automatic history and modifications configuration tabs in auto mode', () => {
        renderAppNavBar(getTab(APP_PATHS.processHistory.auto));

        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
        expect(screen.queryByRole('tab', { name: 'Manual process history' })).not.toBeInTheDocument();
    });

    it('selects the modifications configuration tab on its route', () => {
        renderAppNavBar(getTab(APP_PATHS.modificationsConfiguration));

        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'true'
        );
        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
    });

    it('only shows the manual history and the workspace modifications configuration tabs in sandbox mode', () => {
        renderAppNavBar(getTab(APP_PATHS.processHistory.manual));

        expect(screen.getByRole('tab', { name: 'Manual process history' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'href',
            APP_PATHS.sandboxModificationsConfiguration
        );
        expect(screen.queryByRole('tab', { name: 'Automatic process history' })).not.toBeInTheDocument();
    });

    it('selects the workspace modifications configuration tab on its route', () => {
        renderAppNavBar(getTab(APP_PATHS.sandboxModificationsConfiguration));

        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'true'
        );
        expect(screen.getByRole('tab', { name: 'Manual process history' })).toHaveAttribute('aria-selected', 'false');
        expect(screen.getAllByRole('tab')).toHaveLength(2);
    });

    it('shows the auto mode tabs with none selected when there is no current tab', () => {
        renderAppNavBar(undefined);

        expect(screen.getByRole('tab', { name: 'Automatic process history' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
        expect(screen.getByRole('tab', { name: 'Modifications configuration' })).toHaveAttribute(
            'aria-selected',
            'false'
        );
        expect(screen.queryByRole('tab', { name: 'Manual process history' })).not.toBeInTheDocument();
    });
});
