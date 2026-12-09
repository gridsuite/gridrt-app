/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';
import {
    CriterionType,
    Limitation,
    Outcome,
    Reason,
    Stage,
    Status,
    type ProcessExecutionSummary,
} from 'shared/api/snapshot-refiner-api';
import enMessages from 'shared/translations/en/common.json';
import frMessages from 'shared/translations/fr/common.json';
import ProcessOutcomeSummary from '../components/ProcessOutcomeSummary';

const success: ProcessExecutionSummary = {
    processUuid: 'process-123',
    caseName: 'TestGrid',
    status: Status.Completed,
    startedAt: '2026-01-01T10:00:00Z',
    outcome: Outcome.Ok,
    recoveredLimitations: [],
    qualityIndicators: [],
    limitationsComplete: true,
};

function renderSummary(locale: 'en' | 'fr', summary: ProcessExecutionSummary) {
    return render(
        <IntlProvider locale={locale} messages={locale === 'fr' ? frMessages : enMessages}>
            <ProcessOutcomeSummary summary={summary} />
        </IntlProvider>
    );
}

describe.each(['en', 'fr'] as const)('Examples (%s)', (locale) => {
    it('explains that no snapshot was generated and the second estimation failed', () => {
        renderSummary(locale, {
            ...success,
            outcome: Outcome.Ko,
            definitiveFailure: { stage: Stage.StateEstimation, reason: Reason.Divergence, attempt: 2 },
            limitationsComplete: false,
        });

        expect(
            screen.getByText(
                locale === 'fr' ? "Aucun point figé enrichi n'a pu être généré." : 'No snapshot could be generated.'
            )
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                locale === 'fr' ? "Échec de la deuxième estimation d'état" : 'Failure of the second state estimation'
            )
        ).toBeInTheDocument();
        expect(screen.getByText('Divergence')).toBeInTheDocument();
    });

    it('explains the recovered divergence and the required network modifications', () => {
        renderSummary(locale, { ...success, recoveredLimitations: [Limitation.StateEstimation] });

        expect(
            screen.getByText(
                locale === 'fr' ? 'Un point figé enrichi a pu être généré.' : 'A snapshot could be generated.'
            )
        ).toBeInTheDocument();
        expect(screen.getByText(locale === 'fr' ? 'Réserves' : 'Limitations')).toBeInTheDocument();
        expect(
            screen.getByText(
                locale === 'fr'
                    ? "Comme l'estimation d'état initiale n'a pas abouti, des modifications de réseau de secours ont dû être appliquées."
                    : 'Because the initial state estimation did not succeed, fallback network modifications had to be applied.'
            )
        ).toBeInTheDocument();
    });

    it('explains poor data quality and too many lost flows, with values as secondary details', () => {
        renderSummary(locale, {
            ...success,
            qualityIndicators: [{ type: CriterionType.TransitsPerdus, value: 12, threshold: 10 }],
        });

        expect(
            screen.getByText(
                locale === 'fr' ? 'Un point figé enrichi a pu être généré.' : 'A snapshot could be generated.'
            )
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                locale === 'fr'
                    ? 'Faible qualité des données (trop de transits perdus).'
                    : 'Poor data quality (too many lost flows).'
            )
        ).toBeInTheDocument();
        expect(
            screen.getByText(locale === 'fr' ? 'valeur 12 ; seuil 10' : 'value 12; threshold 10')
        ).toBeInTheDocument();
    });

    it('does not invent an attempt when the backend cannot identify one', () => {
        renderSummary(locale, {
            ...success,
            outcome: Outcome.Ko,
            definitiveFailure: { stage: Stage.StateEstimation, reason: Reason.TechnicalError },
        });

        expect(
            screen.getByText(locale === 'fr' ? "Échec de l'estimation d'état" : 'Failure of the state estimation')
        ).toBeInTheDocument();
        expect(screen.queryByText(/undefined|NaN/)).not.toBeInTheDocument();
    });

    it.each([
        [Stage.StateEstimation, 1, 'Failure of the first state estimation', "Échec de la première estimation d'état"],
        [Stage.StateEstimation, 3, 'Failure of the third state estimation', "Échec de la troisième estimation d'état"],
        [
            Stage.StateEstimation,
            4,
            'Failure of state estimation attempt 4',
            "Échec de l'estimation d'état à la tentative 4",
        ],
        [Stage.LoadFlow, 2, 'Failure of the second load flow', 'Échec du deuxième calcul de répartition'],
        [Stage.LoadFlow, 1, 'Failure of the first load flow', 'Échec du premier calcul de répartition'],
        [Stage.LoadFlow, 3, 'Failure of the third load flow', 'Échec du troisième calcul de répartition'],
        [Stage.LoadFlow, 4, 'Failure of load flow attempt 4', 'Échec du calcul de répartition à la tentative 4'],
    ] as const)('localizes %s attempt %s', (stage, attempt, english, french) => {
        renderSummary(locale, {
            ...success,
            outcome: Outcome.Ko,
            definitiveFailure: { stage, attempt },
        });

        expect(screen.getByText(locale === 'fr' ? french : english)).toBeInTheDocument();
    });
});

describe.each(['en', 'fr'] as const)('Consistent process messages (%s)', (locale) => {
    it.each([
        [Stage.LoadFlow, 'Failure of the load flow', 'Échec du calcul de répartition'],
        [Stage.FinalSave, 'Failure of snapshot saving', "Échec de l'enregistrement du point figé"],
        [Stage.NetworkModification, 'Failure of network modification', 'Échec de la modification du réseau'],
        [Stage.Unknown, 'The failed step could not be identified.', "L'étape en échec n'a pas pu être identifiée."],
    ] as const)('shows the outcome before the %s failure explanation', (stage, english, french) => {
        renderSummary(locale, {
            ...success,
            outcome: Outcome.Ko,
            definitiveFailure: { stage, reason: Reason.TechnicalError },
        });

        const messages = locale === 'fr' ? frMessages : enMessages;
        const outcome = screen.getByText(messages['processSummary.outcome.ko']);
        const explanation = screen.getByText(locale === 'fr' ? french : english);
        expect(outcome.compareDocumentPosition(explanation)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(screen.getByText(messages['processSummary.reason.TECHNICAL_ERROR'])).toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.limitations.heading'])).not.toBeInTheDocument();
    });

    it('explains an unavailable failure step without inventing a stage or reason', () => {
        renderSummary(locale, { ...success, outcome: Outcome.Ko });

        expect(
            screen.getByText(
                locale === 'fr'
                    ? "L'étape en échec n'a pas pu être identifiée."
                    : 'The failed step could not be identified.'
            )
        ).toBeInTheDocument();
    });

    it('explains the actions required after a load-flow non-convergence', () => {
        renderSummary(locale, { ...success, recoveredLimitations: [Limitation.LoadFlow] });

        expect(screen.getByText(locale === 'fr' ? 'Réserves' : 'Limitations')).toBeInTheDocument();
        expect(
            screen.getByText(
                locale === 'fr'
                    ? "Après une première non-convergence du calcul de répartition, des modifications de réseau spécifiques ont dû être appliquées et l'estimation d'état relancée."
                    : 'Because the first load flow did not converge, specific network modifications had to be applied and state estimation rerun.'
            )
        ).toBeInTheDocument();
    });

    it.each([
        [CriterionType.EcartsHn, 'too many out-of-bounds gaps', "trop d'écarts hors limites"],
        [CriterionType.NbIter, 'too many iterations', "trop d'itérations"],
        [CriterionType.TransitsPerdus, 'too many lost flows', 'trop de transits perdus'],
    ] as const)('uses the poor-data-quality explanation for %s', (type, english, french) => {
        renderSummary(locale, {
            ...success,
            qualityIndicators: [{ type, value: 12, threshold: 10 }],
            limitationsComplete: false,
        });

        const explanation = screen.getByText(
            locale === 'fr' ? `Faible qualité des données (${french}).` : `Poor data quality (${english}).`
        );
        const messages = locale === 'fr' ? frMessages : enMessages;
        const incomplete = screen.getByText(messages['processSummary.limitationsIncomplete']);
        expect(explanation.compareDocumentPosition(incomplete)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(screen.queryByText(messages['processSummary.noLimitations'])).not.toBeInTheDocument();
    });

    it.each([
        CriterionType.Unknown,
        CriterionType.TauxObs,
        CriterionType.RedondanceAct,
        CriterionType.RedondanceRea,
        CriterionType.InjPerdues,
        CriterionType.TelemesuresInv,
        CriterionType.TelemesuresCrit,
    ])('marks unrendered API criterion %s as incomplete without inventing an explanation', (type) => {
        renderSummary(locale, {
            ...success,
            qualityIndicators: [{ type, value: 12, threshold: 10 }],
        });

        const messages = locale === 'fr' ? frMessages : enMessages;
        expect(screen.getByText(messages['processSummary.outcome.ok'])).toBeInTheDocument();
        expect(screen.getByText(messages['processSummary.limitationsIncomplete'])).toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.noLimitations'])).not.toBeInTheDocument();
        expect(screen.queryByText(/Poor data quality|Faible qualité des données/)).not.toBeInTheDocument();
    });

    it('retains supported quality indicators alongside an unrendered API criterion', () => {
        renderSummary(locale, {
            ...success,
            qualityIndicators: [
                { type: CriterionType.TauxObs, value: 12, threshold: 10 },
                { type: CriterionType.TransitsPerdus, value: 12, threshold: 10 },
            ],
        });

        const messages = locale === 'fr' ? frMessages : enMessages;
        expect(
            screen.getByText(
                locale === 'fr'
                    ? 'Faible qualité des données (trop de transits perdus).'
                    : 'Poor data quality (too many lost flows).'
            )
        ).toBeInTheDocument();
        expect(screen.getByText(messages['processSummary.limitationsIncomplete'])).toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.noLimitations'])).not.toBeInTheDocument();
    });

    it.each([
        [
            Outcome.Running,
            'Snapshot generation is still in progress.',
            'La génération du point figé enrichi est toujours en cours.',
        ],
        [
            Outcome.Unknown,
            'It could not be determined whether a snapshot was generated.',
            "Il n'a pas été possible de déterminer si un point figé enrichi a été généré.",
        ],
    ] as const)('does not claim success or failure when outcome is %s', (outcome, english, french) => {
        renderSummary(locale, { ...success, outcome });

        const messages = locale === 'fr' ? frMessages : enMessages;
        expect(screen.getByText(locale === 'fr' ? french : english)).toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.outcome.ok'])).not.toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.outcome.ko'])).not.toBeInTheDocument();
        expect(screen.queryByText(messages['processSummary.noLimitations'])).not.toBeInTheDocument();
    });

    it('shows the state estimation quality level in the success alert when available', () => {
        renderSummary(locale, { ...success, qualityLevel: 7 });

        const alert = screen.getByRole('alert');
        expect(alert).toHaveTextContent(
            locale === 'fr' ? "Niveau de qualité de l'estimation d'état : 7" : 'State estimation quality level: 7'
        );
    });

    it('does not show a quality level when it is not available', () => {
        renderSummary(locale, success);

        expect(screen.queryByText(/quality level|Niveau de qualité/)).not.toBeInTheDocument();
    });

    it('reports no limitations only for a complete assessment', () => {
        renderSummary(locale, success);

        expect(
            screen.getByText(locale === 'fr' ? "Aucune réserve n'a été signalée." : 'No limitations were reported.')
        ).toBeInTheDocument();
    });
});
