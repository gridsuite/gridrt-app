/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */

import { Alert, Box, Button, Stack } from '@mui/material';
import { FormattedDate, FormattedMessage } from 'react-intl';
import { useGetProcessSummaryQuery } from '../../shared/api/snapshot-refiner-api';
import { Loader } from '../../shared/ui/Loader';
import ProcessOutcomeSummary from './components/ProcessOutcomeSummary';
import { displayDuration, isValidDate } from './processHistorySummaryUtils';
import QuickInfo from './components/QuickInfo';
import SummaryHeader from './components/SummaryHeader';

function ProcessHistorySummary({ processId }: Readonly<{ processId: string }>) {
    const summaryQuery = useGetProcessSummaryQuery({ processUuid: processId });
    const summary = summaryQuery.currentData;

    const duration = summary ? displayDuration(summary.startedAt, summary.completedAt) : null;

    if (summaryQuery.isError) {
        return (
            <Alert
                severity="warning"
                sx={{ mt: 3 }}
                action={
                    <Button color="inherit" size="small" onClick={() => summaryQuery.refetch()}>
                        <FormattedMessage id="processSummary.retry" />
                    </Button>
                }
            >
                <FormattedMessage
                    id={
                        'status' in summaryQuery.error && summaryQuery.error.status === 404
                            ? 'processSummary.notFound'
                            : 'processSummary.unavailable'
                    }
                />
            </Alert>
        );
    }

    if (summaryQuery.isLoading || !summary) {
        return (
            <Box sx={{ mt: 3 }}>
                <Loader />
            </Box>
        );
    }

    return (
        // same layout as the process history list, so the header does not move when navigating between them
        <Stack spacing={2}>
            <SummaryHeader summary={summary} />
            <Stack direction="row" spacing={4}>
                {isValidDate(summary.startedAt) && (
                    <QuickInfo titleKey="StartedAt">
                        <FormattedDate value={summary.startedAt} dateStyle="medium" timeStyle="short" />
                    </QuickInfo>
                )}
                {isValidDate(summary.completedAt) && (
                    <QuickInfo titleKey="CompletedAt">
                        <FormattedDate value={summary.completedAt} dateStyle="medium" timeStyle="short" />
                    </QuickInfo>
                )}
                {duration && <QuickInfo titleKey="Duration">{duration}</QuickInfo>}
            </Stack>
            <ProcessOutcomeSummary summary={summary} />
        </Stack>
    );
}

export default ProcessHistorySummary;
