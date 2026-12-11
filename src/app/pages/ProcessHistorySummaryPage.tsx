/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */
import { useLocation, useParams } from 'react-router';
import ProcessHistorySummary from '../../features/processHistorySummary/ProcessHistorySummary';
import { ProcessType } from '../../shared/api/snapshot-refiner-api';
import { APP_PATHS } from '../router/app-paths';

export default function ProcessHistorySummaryPage() {
    const { id } = useParams<{ id: string }>();
    const { pathname } = useLocation();
    const type = pathname.startsWith(`${APP_PATHS.processHistory.manual}/`) ? ProcessType.Manual : ProcessType.Auto;

    return <ProcessHistorySummary processId={id} processType={type} />;
}
