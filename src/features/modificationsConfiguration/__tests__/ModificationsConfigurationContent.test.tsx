/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CreateModificationApiArg } from 'shared/api/snapshot-refiner-api';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import messagesEn from 'shared/translations/en/common.json';
import messagesFr from 'shared/translations/fr/common.json';
import ModificationsConfigurationContent from '../ModificationsConfigurationContent';

const mocks = vi.hoisted(() => ({
    createModification: vi.fn(),
    dialogProps: null as null | { onCreate?: unknown },
    snackSuccess: vi.fn(),
}));

vi.mock('@gridsuite/commons-ui', () => ({
    BASE_MODIFICATION_TABLE_COLUMNS: { NAME: { id: 'name' } },
    EquipmentType: { SUBSTATION: 'SUBSTATION' },
    GetEditableModificationDialogs: () => new Map([['SUBSTATION_CREATION', {}]]),
    ModificationDialog: ({ onCreate }: { onCreate?: unknown }) => {
        mocks.dialogProps = { onCreate };
        return <div data-testid="modification-dialog" />;
    },
    ModificationType: {
        SUBSTATION_CREATION: 'SUBSTATION_CREATION',
        SUBSTATION_MODIFICATION: 'SUBSTATION_MODIFICATION',
        EQUIPMENT_DELETION: 'EQUIPMENT_DELETION',
        VOLTAGE_LEVEL_CREATION: 'VOLTAGE_LEVEL_CREATION',
    },
    NameCellRenderer: () => null,
    NameHeaderRenderer: () => null,
    NetworkModificationsMenu: ({ onItemClick }: { onItemClick: (type: string) => void }) => (
        <button type="button" onClick={() => onItemClick('SUBSTATION_CREATION')}>
            Select modification
        </button>
    ),
    NetworkModificationsTable: () => null,
    networkModificationTableStyles: { columnCell: { modificationName: {} } },
    useSnackMessage: () => ({ snackSuccess: mocks.snackSuccess }),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useCreateModificationMutation: () => [mocks.createModification],
}));

const renderContent = (locale: 'en' | 'fr') => {
    render(
        <IntlProvider locale={locale} messages={locale === 'en' ? messagesEn : messagesFr}>
            <ModificationsConfigurationContent
                modifications={[]}
                isFetching={false}
                currentTargetStep={ModificationTargetStep.ESTIM_MODIFICATIONS}
                reFetchModifications={vi.fn()}
            />
        </IntlProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Select modification' }));
};

const getCreateHandler = () => {
    const { onCreate } = mocks.dialogProps ?? {};
    if (typeof onCreate !== 'function') {
        throw new Error('Creation handler was not passed to the dialog');
    }
    return onCreate as (dto: CreateModificationApiArg['body']) => Promise<void>;
};

describe('ModificationsConfigurationContent creation feedback', () => {
    beforeEach(() => {
        mocks.createModification.mockReset();
        mocks.createModification.mockReturnValue({ unwrap: () => Promise.resolve('created') });
        mocks.dialogProps = null;
        mocks.snackSuccess.mockReset();
    });

    it.each([
        ['en', 'Modification created successfully'],
        ['fr', 'Modification créée avec succès'],
    ] as const)('shows a success snackbar after creation resolves in %s', async (locale, expectedMessage) => {
        let resolveMutation!: (value: string) => void;
        const mutation = new Promise<string>((resolve) => {
            resolveMutation = resolve;
        });
        mocks.createModification.mockReturnValue({ unwrap: () => mutation });
        renderContent(locale);

        const dto = { name: 'new modification' };
        const creation = getCreateHandler()(dto);

        expect(mocks.createModification).toHaveBeenCalledWith({
            targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            body: dto,
        });
        expect(mocks.snackSuccess).not.toHaveBeenCalled();

        resolveMutation('created');
        await creation;

        expect(mocks.snackSuccess).toHaveBeenCalledWith({ messageTxt: expectedMessage });
    });

    it('does not show a success snackbar when creation fails', async () => {
        const error = new Error('request failed');
        mocks.createModification.mockReturnValue({ unwrap: () => Promise.reject(error) });
        renderContent('en');

        await expect(getCreateHandler()({ name: 'new modification' })).rejects.toBe(error);
        expect(mocks.snackSuccess).not.toHaveBeenCalled();
    });
});
