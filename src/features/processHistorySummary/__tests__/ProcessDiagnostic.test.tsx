/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';
import enMessages from 'shared/translations/en/common.json';
import frMessages from 'shared/translations/fr/common.json';
import { server } from 'test-utils/msw/server';
import { createTestContext } from 'test-utils/create-test-context';
import ProcessDiagnostic from '../components/ProcessDiagnostic';

const diagnosticUrl = '*/snapshot-refiner/v1/process/process-123/diagnostic';

const emptyDiagnostic = {
    processUuid: 'process-123',
    estimationStepName: 'estimation',
    estimationResultAvailability: 'AVAILABLE',
    estimationReportAvailability: 'AVAILABLE',
    largestOutOfBoundMeasurements: [],
    recurrentConvergenceBuses: [],
    invalidatedMeasurements: [],
};

function renderDiagnostic(locale: 'en' | 'fr' = 'en', disabled = false) {
    const context = createTestContext();
    const messages = locale === 'fr' ? frMessages : enMessages;
    render(
        <IntlProvider locale={locale} messages={messages}>
            <ProcessDiagnostic processUuid="process-123" disabled={disabled} />
        </IntlProvider>,
        { wrapper: context.wrapper }
    );
    return messages;
}

function openDiagnostic(locale: 'en' | 'fr' = 'en') {
    const messages = renderDiagnostic(locale);
    fireEvent.click(screen.getByRole('button', { name: messages['processDiagnostic.show'] }));
}

describe('ProcessDiagnostic', () => {
    it('lists the largest out-of-bound measurements', async () => {
        server.use(
            http.get(diagnosticUrl, () =>
                HttpResponse.json({
                    ...emptyDiagnostic,
                    largestOutOfBoundMeasurements: [
                        { equipmentId: 'LINE_1', measurementType: 'TRANS_REA_EX', differenceValue: -300.456 },
                        { equipmentId: 'LINE_2', measurementType: 'TRANS_ACT_OR', differenceValue: 200 },
                    ],
                })
            )
        );

        openDiagnostic('fr');

        expect(await screen.findByText('LINE_1 (Transit réactif extrémité) : -300,46')).toBeInTheDocument();
        expect(screen.getByText('LINE_2 (Transit actif origine) : 200,00')).toBeInTheDocument();
        expect(screen.getByText("Estimation d'état analysée : estimation")).toBeInTheDocument();
        expect(screen.getAllByText('Aucun élément')).toHaveLength(2);
    });

    it('lists the buses with recurrent convergence messages', async () => {
        server.use(
            http.get(diagnosticUrl, () =>
                HttpResponse.json({
                    ...emptyDiagnostic,
                    recurrentConvergenceBuses: [
                        { busId: 'BUS A 1_0', occurrences: 12 },
                        { busId: 'BUS_B', occurrences: 1 },
                    ],
                })
            )
        );

        openDiagnostic('en');

        expect(await screen.findByText('BUS A 1_0: 12 messages')).toBeInTheDocument();
        expect(screen.getByText('BUS_B: 1 message')).toBeInTheDocument();
    });

    it('lists the measurements invalidated during the computation', async () => {
        server.use(
            http.get(diagnosticUrl, () =>
                HttpResponse.json({
                    ...emptyDiagnostic,
                    invalidatedMeasurements: [
                        { equipmentId: 'LINE A 1', measurementType: 'TRANS_REA_EX' },
                        { equipmentId: 'LINE B 2', measurementType: 'TRANS_ACT_OR' },
                    ],
                })
            )
        );

        openDiagnostic('fr');

        expect(await screen.findByText('Télémesures invalidées pendant le calcul')).toBeInTheDocument();
        expect(screen.getByText('LINE A 1 (Transit réactif extrémité)')).toBeInTheDocument();
        expect(screen.getByText('LINE B 2 (Transit actif origine)')).toBeInTheDocument();
    });

    it('distinguishes unavailable data from empty lists', async () => {
        server.use(
            http.get(diagnosticUrl, () =>
                HttpResponse.json({
                    ...emptyDiagnostic,
                    estimationStepName: undefined,
                    estimationResultAvailability: 'UNAVAILABLE',
                    estimationReportAvailability: 'UNAVAILABLE',
                })
            )
        );

        openDiagnostic('en');

        expect(await screen.findAllByText(enMessages['processDiagnostic.unavailable'])).toHaveLength(3);
        expect(screen.queryByText(enMessages['processDiagnostic.noElement'])).not.toBeInTheDocument();
        expect(screen.queryByText(/Analyzed state estimation/)).not.toBeInTheDocument();
    });

    it('shows an error with a retry button when the diagnostic cannot be loaded', async () => {
        let calls = 0;
        server.use(
            http.get(diagnosticUrl, () => {
                calls += 1;
                return calls === 1
                    ? new HttpResponse(null, { status: 500 })
                    : HttpResponse.json({
                          ...emptyDiagnostic,
                          recurrentConvergenceBuses: [{ busId: 'BUS_1', occurrences: 10 }],
                      });
            })
        );

        openDiagnostic('en');

        expect(await screen.findByText(enMessages['processDiagnostic.loadingError'])).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: enMessages['processSummary.retry'] }));
        expect(await screen.findByText('BUS_1: 10 messages')).toBeInTheDocument();
    });

    it('cannot be opened when disabled', () => {
        renderDiagnostic('en', true);

        expect(screen.getByRole('button', { name: enMessages['processDiagnostic.show'] })).toBeDisabled();
    });
});
