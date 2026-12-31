/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { NetworkModificationMetadata } from '@gridsuite/commons-ui';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CreateWorkspaceModificationApiArg } from 'shared/api/snapshot-refiner-api';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import messagesEn from 'shared/translations/en/common.json';
import messagesFr from 'shared/translations/fr/common.json';
import ModificationsConfigurationContent from '../ModificationsConfigurationContent';
import type { ModificationsConfigurationTable } from '../ModificationsConfigurationTable';

const WORKSPACE_ID = 'workspace-1';

const mocks = vi.hoisted(() => ({
    createModification: vi.fn(),
    modificationUuid: '00000000-0000-0000-0000-000000000001' as const,
    dialogProps: null as null | { onCreate?: unknown; modificationUuid?: string; isReadOnly?: boolean },
    snackSuccess: vi.fn(),
}));

vi.mock('@gridsuite/commons-ui', () => ({
    EquipmentType: { SUBSTATION: 'SUBSTATION' },
    GetEditableModificationDialogs: () => new Map([['SUBSTATION_CREATION', {}]]),
    ModificationDialog: ({
        onCreate,
        modificationUuid,
        isReadOnly,
    }: {
        onCreate?: unknown;
        modificationUuid?: string;
        isReadOnly?: boolean;
    }) => {
        mocks.dialogProps = { onCreate, modificationUuid, isReadOnly };
        return <div data-testid="modification-dialog" />;
    },
    ModificationType: {
        SUBSTATION_CREATION: 'SUBSTATION_CREATION',
        COMPOSITE_MODIFICATION: 'COMPOSITE_MODIFICATION',
        SUBSTATION_MODIFICATION: 'SUBSTATION_MODIFICATION',
        EQUIPMENT_DELETION: 'EQUIPMENT_DELETION',
        VOLTAGE_LEVEL_CREATION: 'VOLTAGE_LEVEL_CREATION',
    },
    NetworkModificationsMenu: ({ onItemClick }: { onItemClick: (type: string) => void }) => (
        <button type="button" onClick={() => onItemClick('SUBSTATION_CREATION')}>
            Select modification
        </button>
    ),
    useSnackMessage: () => ({ snackSuccess: mocks.snackSuccess }),
}));

vi.mock('../components/ImportCompositeModificationsDialog', () => ({
    ImportCompositeModificationsDialog: ({ workspaceId, targetStep }: { workspaceId: string; targetStep: string }) => (
        <div>{`import into ${workspaceId}/${targetStep}`}</div>
    ),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useCreateWorkspaceModificationMutation: () => [mocks.createModification],
}));

vi.mock('../ModificationsConfigurationTable', async () => {
    const { ModificationType } = await import('@gridsuite/commons-ui');
    const modification: NetworkModificationMetadata = {
        uuid: mocks.modificationUuid,
        type: ModificationType.SUBSTATION_CREATION,
        date: new Date('2026-01-01'),
        stashed: false,
        activated: true,
        description: '',
        messageType: '',
        messageValues: '{}',
    };
    return {
        ModificationsConfigurationTable: ({
            workspaceId,
            onEdit,
            onImport,
        }: ComponentProps<typeof ModificationsConfigurationTable>) => (
            <>
                <span>{`table of workspace: ${workspaceId ?? 'none'}`}</span>
                <button type="button" onClick={onImport}>
                    Import composites
                </button>
                <button type="button" onClick={() => onEdit(modification)}>
                    Existing modification
                </button>
                <button
                    type="button"
                    onClick={() => onEdit({ ...modification, type: ModificationType.COMPOSITE_MODIFICATION })}
                >
                    Imported composite
                </button>
            </>
        ),
    };
});

const renderContent = (
    locale: 'en' | 'fr',
    { workspaceId }: { workspaceId?: string } = { workspaceId: WORKSPACE_ID }
) =>
    render(
        <IntlProvider locale={locale} messages={locale === 'en' ? messagesEn : messagesFr}>
            <ModificationsConfigurationContent
                workspaceId={workspaceId}
                modifications={[]}
                isFetching={false}
                currentTargetStep={ModificationTargetStep.ESTIM_MODIFICATIONS}
                reFetchModifications={vi.fn()}
            />
        </IntlProvider>
    );

const selectNewModification = (locale: 'en' | 'fr') => {
    renderContent(locale);
    fireEvent.click(screen.getByRole('button', { name: 'Select modification' }));
};

const getCreateHandler = () => {
    const { onCreate } = mocks.dialogProps ?? {};
    if (typeof onCreate !== 'function') {
        throw new Error('Creation handler was not passed to the dialog');
    }
    return onCreate as (dto: CreateWorkspaceModificationApiArg['body']) => Promise<void>;
};

describe('ModificationsConfigurationContent creation feedback', () => {
    beforeEach(() => {
        mocks.createModification.mockReset();
        mocks.createModification.mockReturnValue({ unwrap: () => Promise.resolve() });
        mocks.dialogProps = null;
        mocks.snackSuccess.mockReset();
    });

    it.each([
        ['en', 'Modification created successfully'],
        ['fr', 'Modification créée avec succès'],
    ] as const)('shows a success snackbar after creation resolves in %s', async (locale, expectedMessage) => {
        let resolveMutation!: () => void;
        const mutation = new Promise<void>((resolve) => {
            resolveMutation = resolve;
        });
        mocks.createModification.mockReturnValue({ unwrap: () => mutation });
        selectNewModification(locale);

        const dto = {
            type: 'COMPOSITE_MODIFICATION',
            name: 'new modification',
        };
        const creation = getCreateHandler()(dto);

        expect(mocks.createModification).toHaveBeenCalledWith({
            workspaceId: WORKSPACE_ID,
            targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            body: dto,
        });
        expect(mocks.snackSuccess).not.toHaveBeenCalled();

        resolveMutation();
        await creation;

        expect(mocks.snackSuccess).toHaveBeenCalledWith({ messageTxt: expectedMessage });
    });

    it('does not show a success snackbar when creation fails', async () => {
        const error = new Error('request failed');
        mocks.createModification.mockReturnValue({ unwrap: () => Promise.reject(error) });
        selectNewModification('en');

        await expect(
            getCreateHandler()({
                type: 'COMPOSITE_MODIFICATION',
                name: 'new modification',
            })
        ).rejects.toBe(error);
        expect(mocks.snackSuccess).not.toHaveBeenCalled();
    });
});

describe('ModificationsConfigurationContent edition', () => {
    beforeEach(() => {
        mocks.createModification.mockReset();
        mocks.dialogProps = null;
    });

    it('opens the import for the selected step of the current workspace', () => {
        renderContent('en');
        fireEvent.click(screen.getByRole('button', { name: 'Import composites' }));
        expect(screen.getByText(`import into ${WORKSPACE_ID}/ESTIM_MODIFICATIONS`)).toBeInTheDocument();
    });

    it('does not open an equipment dialog when clicking an imported composite', () => {
        renderContent('en');
        fireEvent.click(screen.getByRole('button', { name: 'Imported composite' }));
        expect(screen.queryByTestId('modification-dialog')).not.toBeInTheDocument();
    });

    it('allows to add and edit the modifications of a workspace', () => {
        renderContent('en');

        expect(screen.getByText(`table of workspace: ${WORKSPACE_ID}`)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Select modification' })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Existing modification' }));

        expect(screen.getByTestId('modification-dialog')).toBeInTheDocument();
        expect(mocks.dialogProps?.modificationUuid).toBe(mocks.modificationUuid);
        expect(mocks.dialogProps?.isReadOnly).toBe(false);
    });

    it('shows the modifications of the nominal configuration read-only', () => {
        renderContent('en', {});

        expect(screen.getByText('table of workspace: none')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Select modification' })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Existing modification' }));

        expect(screen.getByTestId('modification-dialog')).toBeInTheDocument();
        expect(mocks.dialogProps).toEqual({
            onCreate: undefined,
            modificationUuid: mocks.modificationUuid,
            isReadOnly: true,
        });
        expect(mocks.createModification).not.toHaveBeenCalled();
    });
});
