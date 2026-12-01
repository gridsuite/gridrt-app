/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { lazy } from 'react';
import { Route } from 'react-router';
import { APP_PATHS } from '../app-paths';

const AutoProcessHistoryPage = lazy(() => import('../../pages/process-history/AutoProcessHistoryPage'));
const ManualProcessHistoryPage = lazy(() => import('../../pages/process-history/ManualProcessHistoryPage'));

export const processRoutes = (
    <>
        <Route path={APP_PATHS.autoProcessHistory} element={<AutoProcessHistoryPage />} />
        <Route path={APP_PATHS.manualProcessHistory} element={<ManualProcessHistoryPage />} />
    </>
);
