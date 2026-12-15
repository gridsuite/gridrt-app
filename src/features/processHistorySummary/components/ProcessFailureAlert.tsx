/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Alert, AlertTitle, Typography } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import type { ProcessExecutionSummary, Stage } from '../../../shared/api/snapshot-refiner-api';

type DefinitiveFailure = NonNullable<ProcessExecutionSummary['definitiveFailure']>;

const attemptMessageIds: Partial<Record<Stage, string>> = {
    STATE_ESTIMATION: 'processSummary.failure.STATE_ESTIMATION.attempt',
    LOAD_FLOW: 'processSummary.failure.LOAD_FLOW.attempt',
};

function FailureMessage({ failure }: Readonly<{ failure?: DefinitiveFailure }>) {
    if (!failure) {
        return <FormattedMessage id="processSummary.failure.UNKNOWN" />;
    }

    const messageId =
        failure.attempt !== undefined
            ? (attemptMessageIds[failure.stage] ?? `processSummary.failure.${failure.stage}`)
            : `processSummary.failure.${failure.stage}`;

    return (
        <FormattedMessage
            id={messageId}
            values={failure.attempt === undefined ? undefined : { attempt: failure.attempt }}
        />
    );
}

export default function ProcessFailureAlert({ failure }: Readonly<{ failure?: DefinitiveFailure }>) {
    return (
        <Alert severity="error">
            <AlertTitle>
                <FormattedMessage id="processSummary.outcome.ko" />
            </AlertTitle>
            <Typography>
                <FailureMessage failure={failure} />
            </Typography>
            {failure?.reason && (
                <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id={`processSummary.reason.${failure.reason}`} />
                </Typography>
            )}
        </Alert>
    );
}
