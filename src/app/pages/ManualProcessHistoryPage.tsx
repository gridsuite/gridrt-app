/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import ProcessHistory from '../../features/processHistory/ProcessHistory';
import { ProcessType } from '../../shared/api/snapshot-refiner-api';
import { APP_PATHS } from '../router/app-paths';

export default function ManualProcessHistoryPage() {
    const navigate = useNavigate();

    const onProcessSummaryClick = useCallback(
        (processUuid: string) => navigate(APP_PATHS.processHistory.summary(processUuid, ProcessType.Manual)),
        [navigate]
    );

    return <ProcessHistory processType={ProcessType.Manual} onProcessSummaryClick={onProcessSummaryClick} />;
}
