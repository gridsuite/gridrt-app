/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ComponentProps, useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import ModificationsConfiguration from '../ModificationsConfiguration';
import type ModificationsConfigurationContent from '../ModificationsConfigurationContent';
import type ModificationsConfigurationSidebar from '../ModificationsConfigurationSidebar';

const { loadModifications, loadWorkspaceModifications } = vi.hoisted(() => ({
    loadModifications: vi.fn().mockResolvedValue(undefined),
    loadWorkspaceModifications: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useLazyGetConfigurationModificationsQuery: () => [
        loadModifications,
        { currentData: [{ uuid: 'nominal-modification' }], isFetching: false, isError: false },
    ],
    useLazyGetWorkspaceModificationsQuery: () => [
        loadWorkspaceModifications,
        { currentData: [{ uuid: 'workspace-modification' }], isFetching: false, isError: false },
    ],
}));

vi.mock('../ModificationsConfigurationContent', () => ({
    default: function Content({ reFetchModifications,
                                  workspaceId,
                                  modifications, }: ComponentProps<typeof ModificationsConfigurationContent>) {
        const [hasSelection, setHasSelection] = useState(false);
        return (
            <>
                <button type="button" onClick={reFetchModifications}>
                    Refresh modifications
                </button>
                <button type="button" onClick={() => setHasSelection(true)}>
                    Select modification
                </button>
                <span>{`workspace: ${workspaceId ?? 'none'}`}</span>
                <span>{`modifications: ${modifications.map(({ uuid }) => uuid).join()}`}</span>
                {hasSelection && <span>Modification selected</span>}
            </>
        );
    },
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
        loadWorkspaceModifications.mockClear();
    });

    it('preserves local state on refresh but resets it when the step changes', () => {
        render(<ModificationsConfiguration />);
        fireEvent.click(screen.getByRole('button', { name: 'Select modification' }));
        fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
        expect(screen.getByText('Modification selected')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: ModificationTargetStep.LOADFLOW_MODIFICATIONS }));
        expect(screen.queryByText('Modification selected')).not.toBeInTheDocument();
    });

    it.each(Object.values(ModificationTargetStep))(
        'requests fresh modifications for the selected step %s',
        (targetStep) => {
            render(<ModificationsConfiguration source={{ type: 'nominal' }} />);

            expect(loadModifications).toHaveBeenLastCalledWith({
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            });

            fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
            expect(loadModifications).toHaveBeenLastCalledWith({
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            });

            fireEvent.click(screen.getByRole('button', { name: targetStep }));
            expect(loadModifications).toHaveBeenLastCalledWith({ targetStep });

            fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
            expect(loadModifications).toHaveBeenLastCalledWith({ targetStep });
            expect(loadModifications).toHaveBeenCalledTimes(4);
            expect(loadWorkspaceModifications).not.toHaveBeenCalled();
        }
    );

    it('shows the modifications of the nominal configuration without workspace', () => {
        render(<ModificationsConfiguration source={{ type: 'nominal' }} />);

        expect(screen.getByText('workspace: none')).toBeInTheDocument();
        expect(screen.getByText('modifications: nominal-modification')).toBeInTheDocument();
    });

    it.each(Object.values(ModificationTargetStep))(
        'requests the modifications of the step %s of the workspace',
        (targetStep) => {
            render(<ModificationsConfiguration source={{ type: 'workspace', workspaceId: 'workspace-1' }} />);

            expect(screen.getByText('workspace: workspace-1')).toBeInTheDocument();
            expect(screen.getByText('modifications: workspace-modification')).toBeInTheDocument();
            expect(loadWorkspaceModifications).toHaveBeenLastCalledWith({
                workspaceId: 'workspace-1',
                targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            });

            fireEvent.click(screen.getByRole('button', { name: targetStep }));
            expect(loadWorkspaceModifications).toHaveBeenLastCalledWith({ workspaceId: 'workspace-1', targetStep });

            fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));
            expect(loadWorkspaceModifications).toHaveBeenLastCalledWith({ workspaceId: 'workspace-1', targetStep });
            expect(loadWorkspaceModifications).toHaveBeenCalledTimes(3);
            expect(loadModifications).not.toHaveBeenCalled();
        }
    );

    it('shows every step without modification and without loading any when there is no configuration', () => {
        render(<ModificationsConfiguration source={{ type: 'none' }} />);

        Object.values(ModificationTargetStep).forEach((targetStep) => {
            expect(screen.getByRole('button', { name: targetStep })).toBeInTheDocument();
        });
        expect(screen.getByText('workspace: none')).toBeInTheDocument();
        expect(screen.getByText('modifications:')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: ModificationTargetStep.LOADFLOW_MODIFICATIONS }));
        fireEvent.click(screen.getByRole('button', { name: 'Refresh modifications' }));

        expect(screen.getByText('modifications:')).toBeInTheDocument();
        expect(loadModifications).not.toHaveBeenCalled();
        expect(loadWorkspaceModifications).not.toHaveBeenCalled();
    });
});
