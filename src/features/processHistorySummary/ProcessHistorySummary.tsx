/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */

import { FileDownload } from '@mui/icons-material';
import { Alert, Box, Breadcrumbs, Button, Link, Stack, Typography } from '@mui/material';
import { useSnackMessage } from '@gridsuite/commons-ui';
import { useCallback } from 'react';
import { FormattedDate, FormattedMessage } from 'react-intl';
import { Link as RouterLink, useNavigate } from 'react-router';
import { APP_PATHS } from '../../app/router/app-paths';
import { ProcessType, Status, useGetProcessSummaryQuery } from '../../shared/api/snapshot-refiner-api';
import { DownloadCaseDialog } from '../processHistory/components/DownloadCaseDialog';
import { useDownloadCase } from '../processHistory/hooks/use-download-case';
import { Loader } from '../../shared/ui/Loader';
import { useProcessDeletedListener } from './hooks/use-process-deleted-listener';
import ProcessOutcomeSummary from './components/ProcessOutcomeSummary';
import { displayDuration, isValidDate } from './processHistorySummaryUtils';

function ProcessHistorySummary({
    processId,
    processType = ProcessType.Auto,
}: Readonly<{ processId?: string; processType?: ProcessType }>) {
    const navigate = useNavigate();
    const { snackInfo } = useSnackMessage();
    const summaryQuery = useGetProcessSummaryQuery({ processUuid: processId ?? '' }, { skip: !processId });
    const summary = summaryQuery.currentData;
    const { processToDownload, openDownloadDialog, closeDownloadDialog, onDownloadCase } = useDownloadCase();
    const isManual = processType === ProcessType.Manual;
    const processHistoryPath = isManual ? APP_PATHS.processHistory.manual : APP_PATHS.processHistory.auto;
    const processHistoryTitleKey = isManual ? 'topBar.processHistory.manual' : 'topBar.processHistory.auto';

    const onProcessDeleted = useCallback(() => {
        snackInfo({ headerId: 'processSummary.deleted' });
        // replace: the browser back button must not return to the deleted process
        navigate(processHistoryPath, { replace: true });
    }, [navigate, processHistoryPath, snackInfo]);

    useProcessDeletedListener(processId, onProcessDeleted);

    const duration = summary ? displayDuration(summary.startedAt, summary.completedAt) : null;
    const renderContent = () => {
        if (!processId) {
            return (
                <Alert severity="warning" sx={{ mt: 3 }}>
                    <FormattedMessage id="processSummary.notFound" />
                </Alert>
            );
        }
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
            <Stack spacing={3} sx={{ minWidth: 0, mt: 3 }}>
                <Box sx={{ minWidth: 0 }}>
                    <Stack
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
                    >
                        <Typography variant="h4" component="h1" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                            {summary.caseName || <FormattedMessage id="processSummary.unnamedCase" />}
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<FileDownload />}
                            disabled={summary.status !== Status.Completed || !summary.resultCaseUuid}
                            onClick={() =>
                                openDownloadDialog({
                                    processUuid: summary.processUuid,
                                    caseName: summary.caseName ?? '',
                                    resultCaseUuid: summary.resultCaseUuid,
                                })
                            }
                            sx={{ flexShrink: 0 }}
                        >
                            <FormattedMessage id="DownloadCase" />
                        </Button>
                    </Stack>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 1, mt: 2 }}>
                        {isValidDate(summary.startedAt) && (
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                    <FormattedMessage id="StartedAt" />
                                </Typography>
                                <Typography variant="body2">
                                    <FormattedDate value={summary.startedAt} dateStyle="medium" timeStyle="short" />
                                </Typography>
                            </Box>
                        )}
                        {isValidDate(summary.completedAt) && (
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                    <FormattedMessage id="CompletedAt" />
                                </Typography>
                                <Typography variant="body2">
                                    <FormattedDate value={summary.completedAt} dateStyle="medium" timeStyle="short" />
                                </Typography>
                            </Box>
                        )}
                        {duration && (
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                    <FormattedMessage id="Duration" />
                                </Typography>
                                <Typography variant="body2">{duration}</Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
                <ProcessOutcomeSummary summary={summary} />
            </Stack>
        );
    };

    return (
        // same layout as the process history list, so the header does not move when navigating between them
        <Stack sx={{ height: '100%', width: '100%', px: 3 }}>
            <Stack direction="row" sx={{ alignItems: 'center', my: 2 }}>
                <Box sx={{ py: 1 }}>
                    <Breadcrumbs separator="/" sx={{ typography: 'h5' }}>
                        <Link component={RouterLink} to={processHistoryPath} underline="hover" variant="h5">
                            <FormattedMessage id={processHistoryTitleKey} />
                        </Link>
                        <Typography variant="h5" sx={{ fontWeight: 700 }} aria-current="page">
                            <FormattedMessage id="ProcessSummary" />
                        </Typography>
                    </Breadcrumbs>
                </Box>
            </Stack>
            {renderContent()}
            {processToDownload && (
                <DownloadCaseDialog
                    open
                    processToDownload={processToDownload}
                    onClose={closeDownloadDialog}
                    onDownload={onDownloadCase}
                />
            )}
        </Stack>
    );
}

export default ProcessHistorySummary;
