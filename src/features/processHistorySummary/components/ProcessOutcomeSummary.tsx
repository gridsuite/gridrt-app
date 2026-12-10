/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { WarningAmber } from '@mui/icons-material';
import { Alert, Stack, Typography } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import { Outcome } from '../../../shared/api/snapshot-refiner-api';
import type { ProcessExecutionSummary } from '../../../shared/api/snapshot-refiner-api';

const qualityCriteria: Partial<Record<ProcessExecutionSummary['qualityIndicators'][number]['type'], string>> = {
    ECARTS_HN: 'processSummary.quality.criterion.outOfBoundsGaps',
    NB_ITER: 'processSummary.quality.criterion.iterations',
    TRANSITS_PERDUS: 'processSummary.quality.criterion.lostFlows',
};

function FailureMessage({ failure }: Readonly<{ failure: NonNullable<ProcessExecutionSummary['definitiveFailure']> }>) {
    const attemptMessageIds: Partial<Record<typeof failure.stage, string>> = {
        STATE_ESTIMATION: 'processSummary.failure.STATE_ESTIMATION.attempt',
        LOAD_FLOW: 'processSummary.failure.LOAD_FLOW.attempt',
    };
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

export default function ProcessOutcomeSummary({ summary }: Readonly<{ summary: ProcessExecutionSummary }>) {
    if (summary.outcome === Outcome.Ko) {
        const failure = summary.definitiveFailure;
        return (
            <Alert severity="error">
                <Stack spacing={1}>
                    <Typography sx={{ fontWeight: 700 }}>
                        <FormattedMessage id="processSummary.outcome.ko" />
                    </Typography>
                    {failure && (
                        <Stack spacing={0.5}>
                            <Typography>
                                <FailureMessage failure={failure} />
                            </Typography>
                            {failure.reason && (
                                <Typography variant="body2" color="text.secondary">
                                    <FormattedMessage id={`processSummary.reason.${failure.reason}`} />
                                </Typography>
                            )}
                        </Stack>
                    )}
                    {!failure && (
                        <Typography>
                            <FormattedMessage id="processSummary.failure.UNKNOWN" />
                        </Typography>
                    )}
                </Stack>
            </Alert>
        );
    }

    if (summary.outcome !== Outcome.Ok) {
        return (
            <Alert severity="info">
                <FormattedMessage
                    id={
                        summary.outcome === Outcome.Running
                            ? 'processSummary.outcome.running'
                            : 'processSummary.outcome.unknown'
                    }
                />
            </Alert>
        );
    }

    const qualityIndicators = summary.qualityIndicators.flatMap((indicator) => {
        const criterionMessageId = qualityCriteria[indicator.type];
        return criterionMessageId ? [{ ...indicator, criterionMessageId }] : [];
    });
    // The API enum also includes criteria that do not have a summary explanation yet.
    const limitationsComplete =
        summary.limitationsComplete && qualityIndicators.length === summary.qualityIndicators.length;
    const hasLimitations = summary.recoveredLimitations.length > 0 || qualityIndicators.length > 0;
    return (
        <Stack spacing={2}>
            <Alert severity="success">
                <Stack spacing={0.5}>
                    <Typography>
                        <FormattedMessage id="processSummary.outcome.ok" />
                    </Typography>
                    {summary.qualityLevel != null && (
                        <Typography variant="body2" color="text.secondary">
                            <FormattedMessage
                                id="processSummary.qualityLevel"
                                values={{ qualityLevel: summary.qualityLevel }}
                            />
                        </Typography>
                    )}
                </Stack>
            </Alert>
            {(hasLimitations || !limitationsComplete) && (
                <Stack spacing={1}>
                    {hasLimitations && (
                        <Typography sx={{ fontWeight: 700 }}>
                            <FormattedMessage id="processSummary.limitations.heading" />
                        </Typography>
                    )}
                    {summary.recoveredLimitations.map((limitation) => (
                        <Typography key={limitation}>
                            <WarningAmber
                                fontSize="small"
                                aria-hidden="true"
                                color="warning"
                                sx={{ verticalAlign: 'middle', mr: 0.5 }}
                            />
                            <FormattedMessage id={`processSummary.recovered.${limitation}`} />
                        </Typography>
                    ))}
                    {qualityIndicators.map(({ type, value, threshold, criterionMessageId }) => (
                        <Stack key={type} spacing={0.25}>
                            <Typography>
                                <WarningAmber
                                    fontSize="small"
                                    aria-hidden="true"
                                    color="warning"
                                    sx={{ verticalAlign: 'middle', mr: 0.5 }}
                                />
                                <FormattedMessage
                                    id="processSummary.quality.limitation"
                                    values={{ criterion: <FormattedMessage id={criterionMessageId} /> }}
                                />
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                <FormattedMessage id="processSummary.quality.value" values={{ value, threshold }} />
                            </Typography>
                        </Stack>
                    ))}
                    {!limitationsComplete && (
                        <Typography variant="body2" color="text.secondary">
                            <FormattedMessage id="processSummary.limitationsIncomplete" />
                        </Typography>
                    )}
                </Stack>
            )}
            {!hasLimitations && limitationsComplete && (
                <Typography>
                    <FormattedMessage id="processSummary.noLimitations" />
                </Typography>
            )}
        </Stack>
    );
}
