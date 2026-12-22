/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import messages from 'shared/translations/en/common.json';
import ProcessHistorySummaryPage from '../ProcessHistorySummaryPage';

const mocks = vi.hoisted(() => ({
    snackInfo: vi.fn(),
    listenerProcessId: undefined as string | undefined,
    onDeleted: undefined as (() => void) | undefined,
    summaryProps: undefined as { processId: string; showDiagnostic?: boolean } | undefined,
}));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    useSnackMessage: () => ({ snackInfo: mocks.snackInfo }),
}));

vi.mock('../../../features/processHistorySummary/ProcessHistorySummary', () => ({
    default: (props: { processId: string; showDiagnostic?: boolean }) => {
        mocks.summaryProps = props;
        return <div>Process summary content</div>;
    },
}));

vi.mock('../../../features/processHistorySummary/hooks/use-process-deleted-listener', () => ({
    useProcessDeletedListener: (processId: string | undefined, onDeleted: () => void) => {
        mocks.listenerProcessId = processId;
        mocks.onDeleted = onDeleted;
    },
}));

function HistoryRoute() {
    const navigate = useNavigate();
    return (
        <>
            <div>Process history table</div>
            <button type="button" onClick={() => navigate(-1)}>
                Back
            </button>
        </>
    );
}

describe('ProcessHistorySummaryPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.listenerProcessId = undefined;
        mocks.onDeleted = undefined;
        mocks.summaryProps = undefined;
    });

    function renderPage(showDiagnostic?: boolean) {
        return render(
            <MemoryRouter initialEntries={['/previous-page', '/process-history/auto/process-123']} initialIndex={1}>
                <IntlProvider locale="en" messages={messages}>
                    <Routes>
                        <Route
                            path="/process-history/auto/:id"
                            element={
                                <ProcessHistorySummaryPage
                                    parentPath="/process-history/auto"
                                    titleKey="topBar.processHistory.auto"
                                    showDiagnostic={showDiagnostic}
                                />
                            }
                        />
                        <Route path="/process-history/auto" element={<HistoryRoute />} />
                        <Route path="/previous-page" element={<div>Previous page</div>} />
                    </Routes>
                </IntlProvider>
            </MemoryRouter>
        );
    }

    it('passes the process id and hides the diagnostic by default', () => {
        renderPage();

        expect(mocks.summaryProps).toEqual({ processId: 'process-123', showDiagnostic: false });
    });

    it('forwards the diagnostic display to the summary', () => {
        renderPage(true);

        expect(mocks.summaryProps).toEqual({ processId: 'process-123', showDiagnostic: true });
    });

    it('notifies and replaces the summary route when the process is deleted', () => {
        renderPage();

        expect(mocks.listenerProcessId).toBe('process-123');
        act(() => mocks.onDeleted?.());

        expect(mocks.snackInfo).toHaveBeenCalledWith({ headerId: 'processSummary.deleted' });
        expect(screen.getByText('Process history table')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Back' }));
        expect(screen.getByText('Previous page')).toBeInTheDocument();
    });
});
