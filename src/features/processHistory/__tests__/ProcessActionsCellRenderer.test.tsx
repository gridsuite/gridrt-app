/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import { ProcessActionsCellRenderer } from 'features/processHistory/components/renderers/process-actions-cell-renderer';
import { Status } from 'shared/api/snapshot-refiner-api';
import messages from 'shared/translations/en/common.json';

describe('ProcessActionsCellRenderer', () => {
    it('opens the confirmation dialog through the row delete button', () => {
        const onDeleteProcess = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessActionsCellRenderer
                    processUuid="process-1"
                    caseName="Case"
                    status={Status.Completed}
                    onDeleteProcess={onDeleteProcess}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: 'Delete process' }));
        expect(onDeleteProcess).toHaveBeenCalledWith('process-1');
    });

    it('calls the download callback through the row download button', () => {
        const onDownloadClick = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessActionsCellRenderer
                    processUuid="process-1"
                    caseName="Case"
                    status={Status.Completed}
                    onDownloadClick={onDownloadClick}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: 'Download case' }));
        expect(onDownloadClick).toHaveBeenCalledWith('process-1', 'Case');
    });

    it('calls the process summary callback with the row UUID', () => {
        const onProcessSummaryClick = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessActionsCellRenderer
                    processUuid="process-1"
                    caseName="Case"
                    status={Status.Completed}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={onProcessSummaryClick}
                />
            </IntlProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: 'Process summary' }));
        expect(onProcessSummaryClick).toHaveBeenCalledWith('process-1');
    });

    it('keeps the process summary action available while the process is running', () => {
        const onProcessSummaryClick = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessActionsCellRenderer
                    processUuid="process-1"
                    caseName="Case"
                    status={Status.Running}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={onProcessSummaryClick}
                />
            </IntlProvider>
        );

        const summaryButton = screen.getByRole('button', { name: 'Process summary' });
        expect(summaryButton).toBeEnabled();
        fireEvent.click(summaryButton);
        expect(onProcessSummaryClick).toHaveBeenCalledWith('process-1');
    });
});
