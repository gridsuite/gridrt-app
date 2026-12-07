/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { lazy } from 'react';
import { Route } from 'react-router';

const ProcessHistoryPage = lazy(() => import('../../pages/process-history/process-history-page'));
const ProcessHistorySummaryPage = lazy(() => import('../../pages/process-history/process-history-summary-page'));

export const processRoutes = (
    <Route path="process-history">
        <Route index element={<ProcessHistoryPage />} />
        <Route path=":id" element={<ProcessHistorySummaryPage />} />
    </Route>
);
