/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Alert, Stack } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import { Outcome } from '../../../shared/api/snapshot-refiner-api';
import type { ProcessExecutionSummary } from '../../../shared/api/snapshot-refiner-api';
import ProcessFailureAlert from './ProcessFailureAlert';
import ProcessLimitations from './ProcessLimitations';
import ProcessSuccessAlert from './ProcessSuccessAlert';

export default function ProcessOutcomeSummary({ summary }: Readonly<{ summary: ProcessExecutionSummary }>) {
    switch (summary.outcome) {
        case Outcome.Ko:
            return <ProcessFailureAlert failure={summary.definitiveFailure} />;
        case Outcome.Running:
            return (
                <Alert severity="info">
                    <FormattedMessage id="processSummary.outcome.running" />
                </Alert>
            );
        case Outcome.Ok:
            return (
                <Stack spacing={2}>
                    <ProcessSuccessAlert qualityLevel={summary.qualityLevel} />
                    <ProcessLimitations
                        recoveredLimitations={summary.recoveredLimitations}
                        qualityIndicators={summary.qualityIndicators}
                        limitationsComplete={summary.limitationsComplete}
                    />
                </Stack>
            );
        default:
            return (
                <Alert severity="info">
                    <FormattedMessage id="processSummary.outcome.unknown" />
                </Alert>
            );
    }
}
