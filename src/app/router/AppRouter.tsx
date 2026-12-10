/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { getPreLoginPath } from '@gridsuite/commons-ui';
import { Box, Typography } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import { Routes, Route, Navigate, Outlet } from 'react-router';
import { Loader } from 'shared/ui/Loader';
import { lazy, Suspense } from 'react';
import { APP_PATHS } from './app-paths';

const ProcessHistoryPage = lazy(() => import('../pages/ProcessHistoryPage'));
const ProcessHistorySummaryPage = lazy(() => import('../pages/ProcessHistorySummaryPage'));
const ModificationsConfigurationPage = lazy(() => import('../pages/ModificationsConfigurationPage'));

export function AppRouter() {
    return (
        <Suspense fallback={<Loader />}>
            <Routes>
                <Route
                    path={APP_PATHS.home}
                    element={
                        <Box sx={{ mt: 20 }}>
                            <Typography variant="h3" sx={{ color: 'text.primary', textAlign: 'center' }}>
                                Connected
                            </Typography>
                        </Box>
                    }
                />
                <Route element={<Outlet />}>
                    <Route path={APP_PATHS.processHistory.root} element={<ProcessHistoryPage />} />
                    <Route path={APP_PATHS.processHistory.summary(':id')} element={<ProcessHistorySummaryPage />} />
                    <Route path={APP_PATHS.modificationsConfiguration} element={<ModificationsConfigurationPage />} />
                </Route>
                <Route path={APP_PATHS.signInCallback} element={<Navigate replace to={getPreLoginPath() || '/'} />} />
                <Route
                    path={APP_PATHS.logoutCallback}
                    element={<h1>Error: logout failed; you are still logged in.</h1>}
                />

                <Route
                    path={APP_PATHS.notFound}
                    element={
                        <h1>
                            <FormattedMessage id="PageNotFound" />
                        </h1>
                    }
                />
            </Routes>
        </Suspense>
    );
}
