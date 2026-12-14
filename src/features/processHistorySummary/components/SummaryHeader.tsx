/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */
import { Button, Stack, Typography } from '@mui/material';
import { FileDownload } from '@mui/icons-material';
import { FormattedMessage } from 'react-intl';
import { useDownloadCase } from '../../processHistory/hooks/use-download-case';
import { DownloadCaseDialog } from '../../processHistory/components/DownloadCaseDialog';
import { ProcessExecutionSummary, Status } from '../../../shared/api/snapshot-refiner-api';

export default function SummaryHeader({ summary }: Readonly<{ summary: ProcessExecutionSummary }>) {
    const { processToDownload, openDownloadDialog, closeDownloadDialog, onDownloadCase } = useDownloadCase();
    return (
        <>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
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
                >
                    <FormattedMessage id="DownloadCase" />
                </Button>
            </Stack>
            {processToDownload && (
                <DownloadCaseDialog
                    open
                    processToDownload={processToDownload}
                    onClose={closeDownloadDialog}
                    onDownload={onDownloadCase}
                />
            )}
        </>
    );
}
