/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import ModificationsConfiguration from '../ModificationsConfiguration';
import type ModificationsConfigurationContent from '../ModificationsConfigurationContent';
import type ModificationsConfigurationSidebar from '../ModificationsConfigurationSidebar';

const { loadModifications, snackError } = vi.hoisted(() => ({
    loadModifications: vi.fn().mockResolvedValue(undefined),
    snackError: vi.fn(),
}));

vi.mock('@gridsuite/commons-ui', () => ({
    useSnackMessage: () => ({ snackError }),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useLazyGetConfigurationModificationsQuery: () => [loadModifications, { isFetching: false, isError: false }],
}));

vi.mock('../ModificationsConfigurationContent', () => ({
    default: ({ reFetchModifications }: ComponentProps<typeof ModificationsConfigurationContent>) => (
        <button type="button" onClick={reFetchModifications}>
            Refresh modifications
        </button>
    ),
}));

vi.mock('../ModificationsConfigurationSidebar', () => ({
    default: ({ configurations, onSelectConfiguration }: ComponentProps<typeof ModificationsConfigurationSidebar>) => (
        <>
            {configurations.map(({ id }) => (
                <button key={id} type="button" onClick={() => onSelectConfiguration(id)}>
                    {id}
                </button>
            ))}
        </>
    ),
}));

describe('ModificationsConfiguration refresh callback', () => {
    beforeEach(() => {
        loadModifications.mockClear();
        snackError.mockClear();
    });

    it('shows an error snackbar when the initial request rejects', async () => {
        loadModifications.mockRejectedValueOnce(new Error('Loading failed'));
        render(<ModificationsConfiguration />);

        await waitFor(() => {
            expect(snackError).toHaveBeenCalledWith({ messageId: 'getConfigurationModifications' });
        });
    });

    it('shows an error snackbar when refreshing rejects', async () => {
        render(<ModificationsConfiguration />);
        loadModifications.mockRejectedValueOnce(new Error('Loading failed'));

        fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));

        await waitFor(() => {
            expect(snackError).toHaveBeenCalledWith({ messageId: 'getConfigurationModifications' });
        });
    });

    it.each(Object.values(ModificationTargetStep))(
        'requests fresh modifications for the selected step %s',
        (targetStep) => {
            render(<ModificationsConfiguration />);

            expect(loadModifications).toHaveBeenLastCalledWith({
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            });

            fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
            expect(loadModifications).toHaveBeenLastCalledWith(
                { targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS },
                false
            );

            fireEvent.click(screen.getByRole('button', { name: targetStep }));
            expect(loadModifications).toHaveBeenLastCalledWith({ targetStep });

            fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
            expect(loadModifications).toHaveBeenLastCalledWith({ targetStep }, false);
            expect(loadModifications).toHaveBeenCalledTimes(4);
        }
    );
});
