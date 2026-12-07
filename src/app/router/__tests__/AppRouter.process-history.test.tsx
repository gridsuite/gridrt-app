/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import messages from 'shared/translations/en/common.json';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';
import { AppRouter } from '../AppRouter';

vi.mock('../../pages/process-history/process-history-page', () => ({
    default: () => <div>Process history table</div>,
}));

describe('AppRouter process history routes', () => {
    function renderAt(path: string) {
        const { wrapper } = createTestContext();
        server.use(
            http.get('*/snapshot-refiner/v1/process/:id/summary', () =>
                HttpResponse.json({
                    processUuid: 'process-123',
                    caseName: 'Router test case',
                    status: 'COMPLETED',
                    startedAt: '2026-01-01T10:00:00Z',
                    outcome: 'OK',
                    recoveredLimitations: [],
                    qualityIndicators: [],
                    limitationsComplete: true,
                })
            )
        );
        return render(
            <MemoryRouter initialEntries={[path]}>
                <IntlProvider locale="en" messages={messages}>
                    <AppRouter />
                </IntlProvider>
            </MemoryRouter>,
            { wrapper }
        );
    }

    it('renders the summary shell instead of the history list at a direct summary URL', async () => {
        renderAt('/process-history/process-123');

        expect(await screen.findByText('Process summary')).toBeInTheDocument();
        expect(screen.queryByText('Process history table')).not.toBeInTheDocument();
        expect(screen.queryByText('process-123')).not.toBeInTheDocument();
    });

    it('renders the history list at the process history root', async () => {
        renderAt('/process-history');

        expect(await screen.findByText('Process history table')).toBeInTheDocument();
    });

    it('navigates to the history list from the summary breadcrumb', async () => {
        renderAt('/process-history/process-123');

        const breadcrumbLink = await screen.findByRole('link', { name: 'Process history' });
        fireEvent.click(breadcrumbLink);

        expect(await screen.findByText('Process history table')).toBeInTheDocument();
        expect(screen.queryByText('Process summary')).not.toBeInTheDocument();
    });
});
