/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import messages from 'shared/translations/en/common.json';
import { server } from 'test-utils/msw/server';
import { createTestContext } from 'test-utils/create-test-context';
import { invalidateProcessExecution } from 'shared/api/snapshot-refiner-api';
import type { ComponentProps } from 'react';
import type { DownloadCaseDialog } from 'features/processHistory/components/DownloadCaseDialog';
import ProcessHistorySummary from '../ProcessHistorySummary';

const mocks = vi.hoisted(() => ({
    snackInfo: vi.fn(),
    snackSuccess: vi.fn(),
    snackError: vi.fn(),
    downloadResultCase: vi.fn(),
    duplicateExistingCase: vi.fn(),
    downloadDialogProps: null as ComponentProps<typeof DownloadCaseDialog> | null,
}));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    useSnackMessage: () => ({
        snackInfo: mocks.snackInfo,
        snackSuccess: mocks.snackSuccess,
        snackError: mocks.snackError,
    }),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useDownloadResultCaseMutation: () => [mocks.downloadResultCase],
}));

vi.mock('shared/api/explore-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/explore-api')>()),
    useDuplicateExistingCaseMutation: () => [mocks.duplicateExistingCase],
}));

vi.mock('features/processHistory/components/DownloadCaseDialog', () => ({
    DownloadCaseDialog: (props: ComponentProps<typeof DownloadCaseDialog>) => {
        mocks.downloadDialogProps = props;
        return <div data-testid="download-dialog" />;
    },
}));

const summaryUrl = (id: string) => `*/snapshot-refiner/v1/process/${id}/summary`;

function renderSummary(processId = 'process-123', showDiagnostic = false) {
    const context = createTestContext();
    const ui = (id: string) => (
        <IntlProvider locale="en" messages={messages}>
            <ProcessHistorySummary processId={id} showDiagnostic={showDiagnostic} />
        </IntlProvider>
    );
    const result = render(ui(processId), { wrapper: context.wrapper });
    return {
        ...result,
        ...context,
        rerenderSummary: (nextProcessId: string) => result.rerender(ui(nextProcessId)),
    };
}

const successfulSummary = {
    processUuid: 'process-123',
    caseName: 'Test case',
    resultCaseUuid: 'result-case-1',
    status: 'COMPLETED',
    startedAt: '2026-01-01T10:00:00Z',
    completedAt: '2026-01-01T10:00:01.001Z',
    outcome: 'OK',
    definitiveFailure: null,
    recoveredLimitations: ['STATE_ESTIMATION', 'LOAD_FLOW'],
    qualityIndicators: [{ type: 'ECARTS_HN', value: 2, threshold: 1 }],
    limitationsComplete: true,
};

describe('ProcessHistorySummary', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.downloadDialogProps = null;
    });

    it('loads only the summary, renders metadata and outcome details', async () => {
        const requested: string[] = [];
        server.use(
            http.get('*/snapshot-refiner/v1/process/*', ({ request }) => {
                requested.push(new URL(request.url).pathname.replace('/api/gateway', ''));
                return HttpResponse.json(successfulSummary);
            })
        );

        renderSummary();

        expect(await screen.findByText('Test case')).toBeInTheDocument();
        expect(screen.getByText('00:00:02')).toBeInTheDocument();
        expect(screen.getByText(messages['processSummary.outcome.ok'])).toBeInTheDocument();
        expect(screen.getByText(messages['processSummary.recovered.STATE_ESTIMATION'])).toBeInTheDocument();
        expect(screen.getByText(messages['processSummary.recovered.LOAD_FLOW'])).toBeInTheDocument();
        expect(
            screen.getByText(new RegExp(messages['processSummary.quality.criterion.outOfBoundsGaps']))
        ).toBeInTheDocument();
        await waitFor(() => expect(requested).toEqual(['/snapshot-refiner/v1/process/process-123/summary']));
    });

    it.each([
        ['RUNNING', 'RUNNING', messages['processSummary.outcome.running']],
        ['COMPLETED', 'UNKNOWN', messages['processSummary.outcome.unknown']],
        ['COMPLETED', 'KO', messages['processSummary.outcome.ko']],
    ])('uses backend outcome %s with process status %s', async (status, outcome, text) => {
        server.use(
            http.get(summaryUrl('process-123'), () =>
                HttpResponse.json({
                    ...successfulSummary,
                    status,
                    outcome,
                    definitiveFailure: outcome === 'KO' ? { stage: 'LOAD_FLOW', reason: 'DIVERGENCE' } : null,
                    recoveredLimitations: [],
                    qualityIndicators: [],
                })
            )
        );

        renderSummary();

        expect(await screen.findByText(text)).toBeInTheDocument();
        if (outcome === 'KO') {
            expect(screen.getByText(messages['processSummary.failure.LOAD_FLOW'])).toBeInTheDocument();
            expect(screen.getByText(messages['processSummary.reason.DIVERGENCE'])).toBeInTheDocument();
        }
    });

    it('distinguishes complete empty limitations from incomplete limitation details', async () => {
        server.use(
            http.get(summaryUrl('process-123'), () =>
                HttpResponse.json({
                    ...successfulSummary,
                    recoveredLimitations: [],
                    qualityIndicators: [],
                    limitationsComplete: true,
                })
            )
        );
        const { unmount } = renderSummary();
        expect(await screen.findByText(messages['processSummary.noLimitations'])).toBeInTheDocument();
        unmount();

        server.use(
            http.get(summaryUrl('process-123'), () =>
                HttpResponse.json({
                    ...successfulSummary,
                    recoveredLimitations: [],
                    qualityIndicators: [],
                    limitationsComplete: false,
                })
            )
        );
        renderSummary();
        expect(await screen.findByText(messages['processSummary.limitationsIncomplete'])).toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.noLimitations'])).not.toBeInTheDocument();
    });

    it('retries a failed summary request and recovers', async () => {
        let calls = 0;
        server.use(
            http.get(summaryUrl('process-123'), () => {
                calls += 1;
                return calls === 1 ? HttpResponse.error() : HttpResponse.json(successfulSummary);
            })
        );

        renderSummary();

        fireEvent.click(await screen.findByRole('button', { name: messages['processSummary.retry'] }));
        expect(await screen.findByText('Test case')).toBeInTheDocument();
        expect(calls).toBe(2);
    });

    it('hides cached summary data after a not-found response', async () => {
        let calls = 0;
        server.use(
            http.get(summaryUrl('process-123'), () => {
                calls += 1;
                return calls === 1 ? HttpResponse.json(successfulSummary) : new HttpResponse(null, { status: 404 });
            })
        );
        const { store } = renderSummary();
        expect(await screen.findByText('Test case')).toBeInTheDocument();

        act(() => invalidateProcessExecution(store.dispatch, 'process-123'));

        expect(await screen.findByText(messages['processSummary.notFound'])).toBeInTheDocument();
        expect(screen.queryByText('Test case')).not.toBeInTheDocument();
    });

    it('does not show the previous summary after switching ids while the new request is pending', async () => {
        let resolveNewSummary: ((response: Response) => void) | undefined;
        server.use(
            http.get(summaryUrl('process-123'), () => HttpResponse.json(successfulSummary)),
            http.get(
                summaryUrl('process-456'),
                () =>
                    new Promise((resolve) => {
                        resolveNewSummary = resolve;
                    })
            )
        );
        const { rerenderSummary } = renderSummary();
        expect(await screen.findByText('Test case')).toBeInTheDocument();

        rerenderSummary('process-456');

        await waitFor(() => expect(resolveNewSummary).toBeDefined());
        expect(screen.queryByText('Test case')).not.toBeInTheDocument();
        act(() =>
            resolveNewSummary?.(
                HttpResponse.json({ ...successfulSummary, processUuid: 'process-456', caseName: 'New case' })
            )
        );
        expect(await screen.findByText('New case')).toBeInTheDocument();
    });

    it('refetches the summary endpoint when execution data is invalidated', async () => {
        let calls = 0;
        server.use(
            http.get(summaryUrl('process-123'), () => {
                calls += 1;
                return HttpResponse.json({ ...successfulSummary, caseName: `Case ${calls}` });
            })
        );
        const { store } = renderSummary();
        expect(await screen.findByText('Case 1')).toBeInTheDocument();

        act(() => invalidateProcessExecution(store.dispatch, 'process-123'));

        expect(await screen.findByText('Case 2')).toBeInTheDocument();
        expect(calls).toBe(2);
    });

    describe('download case', () => {
        const downloadButton = () => screen.findByRole('button', { name: messages.DownloadCase });

        it.each([
            ['the process is still running', { status: 'RUNNING', outcome: 'RUNNING' }],
            ['the process failed', { status: 'FAILED', outcome: 'KO' }],
            ['the process saved no result case', { resultCaseUuid: undefined }],
        ])('disables the button when %s', async (_, override) => {
            server.use(
                http.get(summaryUrl('process-123'), () => HttpResponse.json({ ...successfulSummary, ...override }))
            );
            renderSummary();

            expect(await downloadButton()).toBeDisabled();
        });

        it('opens the dialog with the case name and result case of the summary', async () => {
            server.use(http.get(summaryUrl('process-123'), () => HttpResponse.json(successfulSummary)));
            renderSummary();

            expect(screen.queryByTestId('download-dialog')).not.toBeInTheDocument();
            fireEvent.click(await downloadButton());

            expect(screen.getByTestId('download-dialog')).toBeInTheDocument();
            expect(mocks.downloadDialogProps?.processToDownload).toEqual({
                processUuid: 'process-123',
                caseName: 'Test case',
                resultCaseUuid: 'result-case-1',
            });
            act(() => mocks.downloadDialogProps?.onClose());
            expect(screen.queryByTestId('download-dialog')).not.toBeInTheDocument();
        });

        it('downloads the result case locally', async () => {
            mocks.downloadResultCase.mockReturnValue({ unwrap: () => Promise.resolve('My case.xiidm') });
            server.use(http.get(summaryUrl('process-123'), () => HttpResponse.json(successfulSummary)));
            renderSummary();
            fireEvent.click(await downloadButton());

            await act(async () => {
                await mocks.downloadDialogProps?.onDownload(
                    {},
                    { fileName: 'My case', exportToGridExplore: false, selectedFormat: '', selectedCompression: '' }
                );
            });

            expect(mocks.downloadResultCase).toHaveBeenCalledWith({
                processUuid: 'process-123',
                fileNameInput: 'My case',
            });
            expect(mocks.duplicateExistingCase).not.toHaveBeenCalled();
            expect(mocks.snackSuccess).toHaveBeenCalledOnce();
            expect(screen.queryByTestId('download-dialog')).not.toBeInTheDocument();
        });

        it('duplicates the result case of the summary in GridExplore', async () => {
            mocks.duplicateExistingCase.mockReturnValue({ unwrap: () => Promise.resolve(undefined) });
            server.use(http.get(summaryUrl('process-123'), () => HttpResponse.json(successfulSummary)));
            renderSummary();
            fireEvent.click(await downloadButton());

            await act(async () => {
                await mocks.downloadDialogProps?.onDownload(
                    {},
                    {
                        fileName: 'My case',
                        exportToGridExplore: true,
                        parentDirectoryUuid: 'directory-1',
                        description: 'Description',
                        selectedFormat: '',
                        selectedCompression: '',
                    }
                );
            });

            expect(mocks.duplicateExistingCase).toHaveBeenCalledWith({
                sourceCaseUuid: 'result-case-1',
                caseName: 'My case',
                parentDirectoryUuid: 'directory-1',
                description: 'Description',
            });
            expect(mocks.downloadResultCase).not.toHaveBeenCalled();
            expect(mocks.snackSuccess).toHaveBeenCalledOnce();
        });
    });

    describe('diagnostic help', () => {
        const diagnosticButton = () => screen.findByRole('button', { name: messages['processDiagnostic.show'] });

        it('loads the diagnostic only when the user asks for it, and hides it again', async () => {
            const requested: string[] = [];
            server.use(
                http.get('*/snapshot-refiner/v1/process/*', ({ request }) => {
                    const path = new URL(request.url).pathname.replace('/api/gateway', '');
                    requested.push(path);
                    return path.endsWith('/diagnostic')
                        ? HttpResponse.json({
                              processUuid: 'process-123',
                              estimationStepName: 'estimation',
                              estimationResultAvailability: 'AVAILABLE',
                              estimationReportAvailability: 'AVAILABLE',
                              largestOutOfBoundMeasurements: [],
                              recurrentConvergenceBuses: [{ busId: 'BUS_1', occurrences: 12 }],
                              invalidatedMeasurements: [],
                          })
                        : HttpResponse.json(successfulSummary);
                })
            );
            renderSummary('process-123', true);

            fireEvent.click(await diagnosticButton());

            expect(await screen.findByText('BUS_1: 12 messages')).toBeInTheDocument();
            expect(requested).toEqual([
                '/snapshot-refiner/v1/process/process-123/summary',
                '/snapshot-refiner/v1/process/process-123/diagnostic',
            ]);

            fireEvent.click(screen.getByRole('button', { name: messages['processDiagnostic.hide'] }));
            expect(screen.queryByText('BUS_1: 12 messages')).not.toBeInTheDocument();
        });

        it('is disabled while the process is running', async () => {
            server.use(
                http.get(summaryUrl('process-123'), () =>
                    HttpResponse.json({ ...successfulSummary, status: 'RUNNING', outcome: 'RUNNING' })
                )
            );
            renderSummary('process-123', true);

            expect(await diagnosticButton()).toBeDisabled();
        });

        it('is not offered when the diagnostic is not requested', async () => {
            server.use(http.get(summaryUrl('process-123'), () => HttpResponse.json(successfulSummary)));
            renderSummary('process-123', false);

            expect(await screen.findByText('Test case')).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: messages['processDiagnostic.show'] })).not.toBeInTheDocument();
        });
    });
});
