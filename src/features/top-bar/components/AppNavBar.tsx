/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Tabs, Tab, Box, Typography, Tooltip, useMediaQuery, useTheme } from '@mui/material';
import { NavLink } from 'react-router';
import { ListAlt, Settings } from '@mui/icons-material';
import { type ReactNode } from 'react';
import { useIntl } from 'react-intl';
import { APP_PATHS } from '../../../app/router/app-paths';

export type NavBarPage = 'processHistory' | 'modificationsConfiguration';

export interface NavBarTab {
    /** the same for the tabs of a page in both modes, so that the page stays shown when switching the mode */
    page: NavBarPage;
    icon: ReactNode;
    labelId: string;
    path: string;
    sandboxMode: boolean;
}

export const navBarTabs: NavBarTab[] = [
    {
        page: 'processHistory',
        icon: <ListAlt />,
        labelId: 'topBar.processHistory.auto',
        path: APP_PATHS.processHistory.auto,
        sandboxMode: false,
    },
    {
        page: 'processHistory',
        icon: <ListAlt />,
        labelId: 'topBar.processHistory.manual',
        path: APP_PATHS.processHistory.manual,
        sandboxMode: true,
    },
    {
        page: 'modificationsConfiguration',
        icon: <Settings />,
        labelId: 'topBar.modificationsConfiguration',
        path: APP_PATHS.modificationsConfiguration,
        sandboxMode: false,
    },
    {
        page: 'modificationsConfiguration',
        icon: <Settings />,
        labelId: 'topBar.modificationsConfiguration',
        path: APP_PATHS.sandboxModificationsConfiguration,
        sandboxMode: true,
    },
];

export function isSandboxTab(tab: NavBarTab | undefined): boolean {
    return tab?.sandboxMode ?? false;
}

function TabLabel({ icon, label }: { readonly icon: ReactNode; readonly label: string }) {
    const theme = useTheme();
    const isXs = useMediaQuery(theme.breakpoints.only('xs'));

    return (
        <Tooltip title={label} disableHoverListener={!isXs} disableFocusListener={!isXs} disableTouchListener={!isXs}>
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}>
                {icon}
                <Typography variant="subtitle2" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                    <span>{label}</span>
                </Typography>
            </Box>
        </Tooltip>
    );
}

export function AppNavBar({ currentTab }: Readonly<{ currentTab?: NavBarTab }>) {
    const intl = useIntl();

    const isSandboxMode = isSandboxTab(currentTab);
    const visibleTabs = navBarTabs.filter((tab) => tab.sandboxMode === isSandboxMode);
    const currentTabPath = currentTab?.path ?? false;
    const color = isSandboxMode ? 'secondary' : 'primary';

    return (
        <Tabs value={currentTabPath} textColor={color} indicatorColor={color}>
            {visibleTabs.map((tab) => (
                <Tab
                    key={tab.path}
                    value={tab.path}
                    component={NavLink}
                    to={tab.path}
                    label={<TabLabel icon={tab.icon} label={intl.formatMessage({ id: tab.labelId })} />}
                />
            ))}
        </Tabs>
    );
}
