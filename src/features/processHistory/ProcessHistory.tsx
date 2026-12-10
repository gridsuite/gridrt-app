/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Close, Delete } from '@mui/icons-material';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useCallback, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useNavigate } from 'react-router';
import type { AgGridReact } from 'ag-grid-react';
import { ProcessType, useDeleteProcessExecutionMutation } from '../../shared/api/snapshot-refiner-api';
import { useProcessResults } from './hooks/use-process-list';
import { useDownloadCase } from './hooks/use-download-case';
import { ProcessHistorySortProvider } from './components/process-history-sort-provider';
import { ProcessHistoryFilterProvider } from './components/process-history-filter-provider';
import { DeleteProcessDialog } from './components/DeleteProcessDialog';
import ProcessHistoryTable from './ProcessHistoryTable';
import { DownloadCaseDialog } from './components/DownloadCaseDialog';
import { APP_PATHS } from '../../app/router/app-paths';
import { getCaseSavingResultUuid } from './processHistoryUtils';

type ProcessHistoryProps = {
    processType: ProcessType;
};

function ProcessHistory({ processType }: ProcessHistoryProps) {
    const navigate = useNavigate();
    const { executions, isLoading } = useProcessResults(processType);
    const [deleteProcess] = useDeleteProcessExecutionMutation();
    const { processToDownload, openDownloadDialog, closeDownloadDialog, onDownloadCase } = useDownloadCase();
    const gridRef = useRef<AgGridReact>(null);
    const [selectedProcesses, setSelectedProcesses] = useState<string[]>([]);
    const deletionTargets = useRef<string[]>([]);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const openDeleteDialog = useCallback((processUuids: string[] | string) => {
        let formattedProcessUuids: string[];
        if (!Array.isArray(processUuids)) {
            formattedProcessUuids = [processUuids];
        } else {
            formattedProcessUuids = processUuids;
        }
        if (formattedProcessUuids.length === 0) {
            return;
        }
        deletionTargets.current = [...formattedProcessUuids];
        setDeleteDialogOpen(true);
    }, []);

    const confirmDeletion = async () => {
        if (isDeleting || deletionTargets.current.length === 0) {
            return;
        }
        setIsDeleting(true);
        await Promise.allSettled(deletionTargets.current.map((processUuid) => deleteProcess({ processUuid }).unwrap()));
        setDeleteDialogOpen(false);
        setIsDeleting(false);
    };

    const onDownloadClick = useCallback(
        (processUuid: string, caseName: string) =>
            openDownloadDialog({
                processUuid,
                caseName,
                resultCaseUuid: getCaseSavingResultUuid(executions, processUuid),
            }),
        [executions, openDownloadDialog]
    );

    const onProcessSummaryClick = useCallback(
        (processUuid: string) => navigate(APP_PATHS.processHistory.summary(processUuid, processType)),
        [navigate, processType]
    );

    const processHistoryTitleKey =
        processType === ProcessType.Auto ? 'topBar.processHistory.auto' : 'topBar.processHistory.manual';

    return (
        <ProcessHistorySortProvider>
            <ProcessHistoryFilterProvider>
                <Stack
                    sx={{
                        height: '100%',
                        width: '100%',
                        px: 3,
                    }}
                >
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', my: 2 }}>
                        <Box sx={{ py: 1 }}>
                            {
                                // Small hack to avoid a glitch when selection happens
                            }
                            <Typography variant="h5">
                                <FormattedMessage id={processHistoryTitleKey} />
                            </Typography>
                        </Box>
                        {selectedProcesses.length > 0 && (
                            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                                <Typography variant="body2">
                                    <FormattedMessage
                                        id="processHistory.selectedCount"
                                        values={{ count: selectedProcesses.length }}
                                    />
                                </Typography>
                                <Button startIcon={<Close />} onClick={() => gridRef.current?.api?.deselectAll()}>
                                    <FormattedMessage id="processHistory.cancelSelection" />
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    startIcon={<Delete />}
                                    onClick={() => openDeleteDialog(selectedProcesses)}
                                >
                                    <FormattedMessage id="processHistory.deleteSelected" />
                                </Button>
                            </Stack>
                        )}
                    </Stack>
                    <ProcessHistoryTable
                        executions={executions}
                        isLoading={isLoading}
                        gridRef={gridRef}
                        onSelectionChange={setSelectedProcesses}
                        onDeleteProcess={openDeleteDialog}
                        onDownloadClick={onDownloadClick}
                        onProcessSummaryClick={onProcessSummaryClick}
                    />
                    <DeleteProcessDialog
                        open={deleteDialogOpen}
                        count={deletionTargets.current.length}
                        onClose={() => setDeleteDialogOpen(false)}
                        onConfirm={confirmDeletion}
                        isDeleting={isDeleting}
                    />
                    {processToDownload && (
                        <DownloadCaseDialog
                            open
                            processToDownload={processToDownload}
                            onClose={closeDownloadDialog}
                            onDownload={onDownloadCase}
                        />
                    )}
                </Stack>
            </ProcessHistoryFilterProvider>
        </ProcessHistorySortProvider>
    );
}

export default ProcessHistory;
