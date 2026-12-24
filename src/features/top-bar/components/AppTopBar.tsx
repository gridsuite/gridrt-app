/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { AppBar, Button, Divider, Stack, Toolbar } from '@mui/material';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import { matchPath, useLocation, useNavigate } from 'react-router';
import { PlayArrow as PlayArrowIcon } from '@mui/icons-material';
import { RunProcessDialog } from '../../run-process/components/RunProcessDialog';
import { SandboxModeToggle } from './SandboxModeToggle';
import { AppNavBar, isSandboxTab, navBarTabs } from './AppNavBar';
import type { UserProfile } from '../../authentication/store/authentication.type';
import { APP_PATHS } from '../../../app/router/app-paths';
import { WebSocketStatusActions } from './WebSocketStatusActions';
import { ProcessType } from '../../../shared/api/snapshot-refiner-api';
import { buttonStyles } from '../../../shared/style/button';

export type AppTopBarProps = {
    userProfile: UserProfile | null;
};

function AppTopBar({ userProfile }: Readonly<AppTopBarProps>) {
    const intl = useIntl();
    const [isRunDialogOpen, setRunDialogOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const currentTab = navBarTabs.find((tab) => matchPath({ path: tab.path, end: false }, location.pathname));
    const isSandboxMode = isSandboxTab(currentTab);
    const processType = isSandboxMode ? ProcessType.Manual : ProcessType.Auto;

    const handleSandboxModeChange = (enabled: boolean) => {
        // stays on the same page in the other mode when it exists there, e.g. the modifications configuration
        const counterpartTab = navBarTabs.find((tab) => tab.sandboxMode === enabled && tab.page === currentTab?.page);
        const defaultPath = enabled ? APP_PATHS.processHistory.manual : APP_PATHS.processHistory.auto;
        navigate(counterpartTab?.path ?? defaultPath);
    };

    return (
        <AppBar position="sticky" color="default" elevation={0}>
            {userProfile !== null && (
                <Toolbar
                    disableGutters
                    sx={{
                        minHeight: { xs: 56 },
                        px: 3,
                        alignItems: 'center',
                        flexShrink: 0,
                        bgcolor: (theme) => theme.topBar[isSandboxMode ? 'sandboxMode' : 'autoMode'].background,
                    }}
                >
                    <AppNavBar currentTab={currentTab} />
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', ml: 'auto', flexWrap: 'nowrap' }}>
                        <WebSocketStatusActions />
                        <>
                            <Button
                                variant="contained"
                                color={isSandboxMode ? 'secondary' : 'primary'}
                                startIcon={<PlayArrowIcon />}
                                onClick={() => setRunDialogOpen(true)}
                                sx={buttonStyles.defaultButton}
                            >
                                {intl.formatMessage({ id: 'topBar.runProcess' })}
                            </Button>
                            <Divider orientation="vertical" flexItem />
                        </>
                        <SandboxModeToggle isSandboxMode={isSandboxMode} onChange={handleSandboxModeChange} />
                    </Stack>
                </Toolbar>
            )}
            <RunProcessDialog
                open={isRunDialogOpen}
                onClose={() => setRunDialogOpen(false)}
                processType={processType}
            />
        </AppBar>
    );
}

export default AppTopBar;
