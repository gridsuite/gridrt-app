/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Box, useTheme } from '@mui/material';
import { useIntl } from 'react-intl';
import type { RefObject } from 'react';
import { useCallback, useEffect, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
    CustomAGGrid,
    updateAgGridFilters,
    useCustomAggridFilterContext,
    useCustomAggridSortContext,
} from '@gridsuite/commons-ui';
import { ColDef, GridApi, RowClassParams, RowSelectionOptions, RowStyle } from 'ag-grid-community';
import { Status } from '../../shared/api/snapshot-refiner-api';
import { ProcessExecutionInfo } from './model/process-execution-info';
import {
    PROCESS_HISTORY_FILTER_PARAMS,
    PROCESS_HISTORY_SORT_PARAMS,
    processResultsColumnsDefinition,
} from './processHistoryUtils';
import { DefaultTextRenderer } from './components/renderers/default-text-renderer';

type ProcessExecutionListProps = {
    executions: ProcessExecutionInfo[];
    isLoading: boolean;
    gridRef: RefObject<AgGridReact | null>;
    onSelectionChange: (processUuids: string[]) => void;
    onDeleteProcess: (processUuid: string) => void;
    onDownloadClick: (processUuid: string, caseName: string) => void;
    onProcessSummaryClick: (processUuid: string) => void;
};

// only what differs from AG Grid defaults (sortable, no filter), columns override what is specific to them
const defaultColDef = {
    resizable: false,
    lockPinned: true,
    wrapHeaderText: true,
    autoHeaderHeight: true,
    cellRenderer: DefaultTextRenderer,
} satisfies ColDef;

const rowSelection: RowSelectionOptions<ProcessExecutionInfo> = {
    mode: 'multiRow',
    checkboxes: true,
    headerCheckbox: true,
    selectAll: 'filtered',
    enableClickSelection: false,
    isRowSelectable: ({ data }) => data?.status !== Status.Running,
};

// clicks on these elements must not open the process summary
const ROW_CLICK_IGNORED_SELECTOR = 'button, .ag-cell[col-id="actions"]';

export default function ProcessHistoryTable({
    executions,
    isLoading,
    gridRef,
    onSelectionChange,
    onDeleteProcess,
    onDownloadClick,
    onProcessSummaryClick,
}: Readonly<ProcessExecutionListProps>) {
    const theme = useTheme();
    const intl = useIntl();
    const sortState = useCustomAggridSortContext().getSortConfig(PROCESS_HISTORY_SORT_PARAMS);
    const filters = useCustomAggridFilterContext().getFilters(PROCESS_HISTORY_FILTER_PARAMS);

    const applyTableState = useCallback(
        (api: GridApi) => {
            api.applyColumnState({
                state: sortState ?? [],
                defaultState: { sort: null },
            });
            updateAgGridFilters(api, filters);
        },
        [sortState, filters]
    );

    useEffect(() => {
        gridRef.current?.api?.applyColumnState({
            state: sortState ?? [],
            defaultState: { sort: null },
        });
    }, [gridRef, sortState]);

    useEffect(() => {
        updateAgGridFilters(gridRef.current?.api, filters);
    }, [filters, gridRef]);

    const getCustomRowStyle = useCallback(
        ({ data }: RowClassParams<ProcessExecutionInfo>): RowStyle => ({
            background: theme.palette.background.default,
            // a scheduled process has no summary yet
            ...(data?.status === Status.Scheduled && { cursor: 'default' }),
        }),
        [theme]
    );

    const getEnumLabel = useCallback(
        (value: string) => intl.formatMessage({ id: value, defaultMessage: value }),
        [intl]
    );

    const columns = useMemo(() => {
        return processResultsColumnsDefinition(
            intl,
            getEnumLabel,
            onDownloadClick,
            onProcessSummaryClick,
            onDeleteProcess
        );
    }, [intl, getEnumLabel, onDownloadClick, onProcessSummaryClick, onDeleteProcess]);

    const hasSelection = (gridRef.current?.api?.getSelectedRows()?.length ?? 0) > 0;

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                width: '100%',
                // the whole row opens the process summary
                '& .ag-row': {
                    cursor: hasSelection ? 'default' : 'pointer',
                },
                '& .ag-selection-checkbox': {
                    visibility: hasSelection ? 'visible' : 'hidden',
                },
                '& .ag-header-select-all': {
                    visibility: 'hidden',
                },
                '& .ag-row:hover .ag-selection-checkbox, & .ag-row:has(:focus-visible) .ag-selection-checkbox': {
                    visibility: 'visible',
                },
                '& .ag-header-cell:hover .ag-header-select-all': {
                    visibility: 'visible',
                },
                '& .ag-header-select-all:has(input:checked)': {
                    visibility: 'visible',
                },
                '& .ag-header-select-all:has(input:indeterminate)': {
                    visibility: 'visible',
                },
                '& .process-delete-icon': {
                    visibility: 'hidden',
                },
                '& .process-summary-icon': {
                    visibility: 'hidden',
                },
                // row deletion and process summary actions are hidden while a selection exists
                ...(!hasSelection && {
                    '& .ag-row:hover .process-delete-icon, & .ag-row:has(:focus-visible) .process-delete-icon': {
                        visibility: 'visible',
                    },
                    '& .ag-row:hover .process-summary-icon, & .ag-row:has(:focus-visible) .process-summary-icon': {
                        visibility: 'visible',
                    },
                }),
            }}
        >
            <CustomAGGrid
                ref={gridRef}
                rowData={executions}
                // on error there is no row: the grid shows its no rows overlay and the error is shown in a snackbar
                loading={isLoading}
                defaultColDef={defaultColDef}
                columnDefs={columns}
                rowSelection={rowSelection}
                selectionColumnDef={{
                    width: 32,
                    minWidth: 32,
                    sortable: false,
                    resizable: false,
                }}
                getRowId={({ data }) => data.processUuid}
                onRowClicked={({ data, event }) => {
                    // ignore clicks when rows are selected
                    if (hasSelection) {
                        return;
                    }
                    // the action buttons (and the gaps between them, or disabled ones) handle their own clicks
                    if ((event?.target as Element | null)?.closest(ROW_CLICK_IGNORED_SELECTOR)) {
                        return;
                    }
                    if (data?.processUuid && data.status !== Status.Scheduled) {
                        onProcessSummaryClick(data.processUuid);
                    }
                }}
                onSelectionChanged={({ api }) => {
                    onSelectionChange(
                        api
                            .getSelectedRows()
                            .map((row: ProcessExecutionInfo) => row.processUuid)
                            .filter((processUuid): processUuid is string => processUuid !== undefined)
                    );
                }}
                onGridReady={({ api }) => {
                    applyTableState(api);
                }}
                getRowStyle={getCustomRowStyle}
            />
        </Box>
    );
}
