/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { getPreLoginPath } from '@gridsuite/commons-ui';
import { FormattedMessage } from 'react-intl';
import { Routes, Route, Navigate, Outlet } from 'react-router';
import { Loader } from 'shared/ui/Loader';
import { lazy, Suspense } from 'react';
import { APP_PATHS } from './app-paths';
import { ProcessType } from '../../shared/api/snapshot-refiner-api';

const AutoProcessHistoryPage = lazy(() => import('../pages/./AutoProcessHistoryPage'));
const ManualProcessHistoryPage = lazy(() => import('../pages/./ManualProcessHistoryPage'));
const ProcessHistorySummaryPage = lazy(() => import('../pages/ProcessHistorySummaryPage'));
const ModificationsConfigurationPage = lazy(() => import('../pages/ModificationsConfigurationPage'));
const WorkspaceModificationsConfigurationPage = lazy(() => import('../pages/WorkspaceModificationsConfigurationPage'));

export function AppRouter() {
    return (
        <Suspense fallback={<Loader />}>
            <Routes>
                <Route path={APP_PATHS.home} element={<Navigate replace to={APP_PATHS.processHistory.auto} />} />
                <Route element={<Outlet />}>
                    <Route path={APP_PATHS.processHistory.auto} element={<AutoProcessHistoryPage />} />
                    <Route path={APP_PATHS.processHistory.manual} element={<ManualProcessHistoryPage />} />
                    <Route
                        path={APP_PATHS.processHistory.summary(':id', ProcessType.Auto)}
                        element={
                            <ProcessHistorySummaryPage
                                parentPath={APP_PATHS.processHistory.auto}
                                titleKey="topBar.processHistory.auto"
                                showDiagnostic
                            />
                        }
                    />
                    <Route
                        path={APP_PATHS.processHistory.summary(':id', ProcessType.Manual)}
                        element={
                            <ProcessHistorySummaryPage
                                parentPath={APP_PATHS.processHistory.manual}
                                titleKey="topBar.processHistory.manual"
                            />
                        }
                    />
                    <Route path={APP_PATHS.modificationsConfiguration} element={<ModificationsConfigurationPage />} />
                    <Route
                        path={APP_PATHS.sandboxModificationsConfiguration}
                        element={<WorkspaceModificationsConfigurationPage />}
                    />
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
