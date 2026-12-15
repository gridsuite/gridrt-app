/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { WarningAmber } from '@mui/icons-material';
import { Box, Stack, Typography } from '@mui/material';
import type { PropsWithChildren, ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { ProcessExecutionSummary } from '../../../shared/api/snapshot-refiner-api';

type ProcessLimitationsProps = Pick<
    ProcessExecutionSummary,
    'recoveredLimitations' | 'qualityIndicators' | 'limitationsComplete'
>;

const qualityCriteria: Partial<Record<ProcessExecutionSummary['qualityIndicators'][number]['type'], string>> = {
    ECARTS_HN: 'processSummary.quality.criterion.outOfBoundsGaps',
    NB_ITER: 'processSummary.quality.criterion.iterations',
    TRANSITS_PERDUS: 'processSummary.quality.criterion.lostFlows',
};

function LimitationItem({ children, secondary }: Readonly<PropsWithChildren<{ secondary?: ReactNode }>>) {
    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
            <WarningAmber fontSize="small" aria-hidden="true" color="warning" />
            <Box>
                <Typography>{children}</Typography>
                {secondary && (
                    <Typography variant="body2" color="text.secondary">
                        {secondary}
                    </Typography>
                )}
            </Box>
        </Stack>
    );
}

export default function ProcessLimitations({
    recoveredLimitations,
    qualityIndicators,
    limitationsComplete,
}: Readonly<ProcessLimitationsProps>) {
    const intl = useIntl();
    const supportedQualityIndicators = qualityIndicators.flatMap((indicator) => {
        const criterionMessageId = qualityCriteria[indicator.type];
        return criterionMessageId ? [{ ...indicator, criterionMessageId }] : [];
    });
    // The API enum also includes criteria that do not have a summary explanation yet.
    const isComplete = limitationsComplete && supportedQualityIndicators.length === qualityIndicators.length;
    const hasLimitations = recoveredLimitations.length > 0 || supportedQualityIndicators.length > 0;

    if (!hasLimitations) {
        return isComplete ? (
            <Typography>
                <FormattedMessage id="processSummary.noLimitations" />
            </Typography>
        ) : (
            <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="processSummary.limitationsIncomplete" />
            </Typography>
        );
    }

    return (
        <Stack spacing={1}>
            <Typography variant="h6" component="h2">
                <FormattedMessage id="processSummary.limitations.heading" />
            </Typography>
            {recoveredLimitations.map((limitation) => (
                <LimitationItem key={limitation}>
                    <FormattedMessage id={`processSummary.recovered.${limitation}`} />
                </LimitationItem>
            ))}
            {supportedQualityIndicators.map(({ type, value, threshold, criterionMessageId }) => (
                <LimitationItem
                    key={type}
                    secondary={<FormattedMessage id="processSummary.quality.value" values={{ value, threshold }} />}
                >
                    <FormattedMessage
                        id="processSummary.quality.limitation"
                        values={{ criterion: intl.formatMessage({ id: criterionMessageId }) }}
                    />
                </LimitationItem>
            ))}
            {!isComplete && (
                <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id="processSummary.limitationsIncomplete" />
                </Typography>
            )}
        </Stack>
    );
}
