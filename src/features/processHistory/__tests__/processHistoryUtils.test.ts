/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { describe, expect, it, vi } from 'vitest';
import type { IntlShape } from 'react-intl';
import { getCaseSavingResultUuid, processResultsColumnsDefinition } from 'features/processHistory/processHistoryUtils';
import { ProcessStepType, Status } from 'shared/api/snapshot-refiner-api';

const intlMock = {
    formatMessage: ({ id }: { id: string }) => id,
} as unknown as IntlShape;
const getEnumLabelMock = (value: string) => value;

describe('processResultsColumnsDefinition', () => {
    const onDownloadCase = vi.fn();
    const onProcessSummary = vi.fn();
    it('returns the expected columns in order', () => {
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadCase, onProcessSummary);

        expect(columns.map((col) => col.colId)).toEqual([
            'caseName',
            'status',
            'startedAt',
            'completedAt',
            'duration',
            'actions',
        ]);
    });

    it('resolves header names through intl', () => {
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadCase, onProcessSummary);
        const byColId = (colId: string) => columns.find((col) => col.colId === colId);

        expect(byColId('caseName')?.headerName).toBe('RawSnapshots');
        expect(byColId('status')?.headerName).toBe('Status');
        expect(byColId('startedAt')?.headerName).toBe('StartedAt');
        expect(byColId('completedAt')?.headerName).toBe('CompletedAt');
        expect(byColId('duration')?.headerName).toBe('Duration');
        expect(byColId('actions')?.headerName).toBe('Actions');
    });

    it('lets only the first, not pinned, column fill the remaining width and be resized', () => {
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadCase, onProcessSummary);

        expect(columns[0].pinned).toBeUndefined();
        expect(columns[0].flex).toBe(1);
        expect(columns[0].resizable).toBe(true);
        columns.slice(1).forEach((col) => expect(col.flex).toBeUndefined());
        // the other columns keep the table default (not resizable)
        columns.slice(1).forEach((col) => expect(col.resizable).toBeUndefined());
    });

    it('sorts and filters the case name and status columns, only sorts the date columns', () => {
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadCase, onProcessSummary);
        const contextOf = (colId: string) => columns.find((col) => col.colId === colId)?.context;

        ['caseName', 'status'].forEach((colId) => {
            expect(contextOf(colId)?.sortParams).toBeDefined();
            expect(contextOf(colId)?.filterComponent).toBeDefined();
        });
        ['startedAt', 'completedAt'].forEach((colId) => {
            expect(contextOf(colId)?.sortParams).toBeDefined();
            expect(contextOf(colId)?.filterComponent).toBeUndefined();
        });
        expect(contextOf('actions')?.sortParams).toBeUndefined();
        expect(contextOf('actions')?.filterComponent).toBeUndefined();
    });

    it('falls back to caseUuid when caseName is missing in the valueGetter', () => {
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadCase, onProcessSummary);
        const caseNameCol = columns.find((col) => col.colId === 'caseName');
        const valueGetter = caseNameCol?.valueGetter as (params: any) => unknown;

        expect(valueGetter({ data: { caseName: 'A name', caseUuid: 'uuid-1' } })).toBe('A name');
        expect(valueGetter({ data: { caseUuid: 'uuid-1' } })).toBe('uuid-1');
    });

    it('passes the delete dialog callback to the row actions', () => {
        const onDeleteProcess = vi.fn();
        const columns = processResultsColumnsDefinition(
            intlMock,
            getEnumLabelMock,
            onDownloadCase,
            onProcessSummary,
            onDeleteProcess
        );
        const actionsCol = columns.find((col) => col.colId === 'actions');
        const params = actionsCol?.cellRendererParams as (params: any) => { onDeleteProcess: (uuid: string) => void };

        params({ data: { processUuid: 'process-1' } }).onDeleteProcess('process-1');
        expect(onDeleteProcess).toHaveBeenCalledWith('process-1');
    });

    it('passes the download callback to the row actions', () => {
        const onDownloadClick = vi.fn();
        const columns = processResultsColumnsDefinition(intlMock, getEnumLabelMock, onDownloadClick, onProcessSummary);
        const actionsColumn = columns.find((column) => column.colId === 'actions');
        const params = actionsColumn?.cellRendererParams as (params: any) => {
            onDownloadClick: (processUuid: string, caseName: string) => void;
        };

        params({ data: { processUuid: 'process-1', caseName: 'Case 1' } }).onDownloadClick('process-1', 'Case 1');
        expect(onDownloadClick).toHaveBeenCalledWith('process-1', 'Case 1');
    });

    it('passes the process summary callback to the row actions', () => {
        const onProcessSummaryClick = vi.fn();
        const columns = processResultsColumnsDefinition(
            intlMock,
            getEnumLabelMock,
            onDownloadCase,
            onProcessSummaryClick
        );
        const actionsColumn = columns.find((column) => column.colId === 'actions');
        const params = actionsColumn?.cellRendererParams as (params: any) => {
            onProcessSummaryClick: (processUuid: string) => void;
        };

        params({ data: { processUuid: 'process-1', caseName: 'Case 1' } }).onProcessSummaryClick('process-1');
        expect(onProcessSummaryClick).toHaveBeenCalledWith('process-1');
    });
});

describe('getCaseSavingResultUuid', () => {
    const caseSaving = (resultUuid: string | undefined, startedAt: string, status = Status.Completed) => ({
        processStepType: ProcessStepType.CaseSaving,
        status,
        resultUuid,
        startedAt,
    });

    it('returns the most recently started completed case saving result, like the server result case', () => {
        const executions = [
            {
                processUuid: 'process-1',
                executionSteps: [
                    caseSaving('final', '2026-01-01T10:05:00Z'),
                    caseSaving('diagnostic', '2026-01-01T10:01:00Z'),
                    caseSaving('failed', '2026-01-01T10:09:00Z', Status.Failed),
                    caseSaving(undefined, '2026-01-01T10:08:00Z'),
                    {
                        processStepType: ProcessStepType.LoadFlow,
                        status: Status.Completed,
                        resultUuid: 'load-flow',
                        startedAt: '2026-01-01T10:10:00Z',
                    },
                ],
            },
        ];

        expect(getCaseSavingResultUuid(executions, 'process-1')).toBe('final');
    });

    it('returns undefined when the process is unknown or saved no case', () => {
        const executions = [
            { processUuid: 'process-1', executionSteps: [caseSaving('r', '2026-01-01T10:00:00Z', Status.Failed)] },
        ];

        expect(getCaseSavingResultUuid(executions, 'process-1')).toBeUndefined();
        expect(getCaseSavingResultUuid(executions, 'process-2')).toBeUndefined();
    });
});
