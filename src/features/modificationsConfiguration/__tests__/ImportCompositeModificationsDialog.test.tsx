/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    type DirectoryItemSelector,
    type DndTable,
    ReferenceType,
    type TreeViewFinderNodeProps,
} from '@gridsuite/commons-ui';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ComponentProps } from 'react';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appMessages } from 'app/config/app-messages';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';
import { ImportCompositeModificationsDialog } from '../components/ImportCompositeModificationsDialog';

const workspaceId = '12345678-1234-1234-1234-123456789abc';
const targetStep = ModificationTargetStep.LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS;
const importUrl = `*/snapshot-refiner/v1/workspaces/${workspaceId}/configuration/modifications/import`;
const sources: TreeViewFinderNodeProps[] = [
    {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'A',
        references: [{ referenceId: '33333333-3333-3333-3333-333333333333', referenceType: ReferenceType.STUDY_NODE }],
    },
    { id: '22222222-2222-2222-2222-222222222222', name: 'B' },
];
const snackSuccess = vi.fn();
const onClose = vi.fn();

vi.mock('@gridsuite/commons-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@gridsuite/commons-ui')>();
    return {
        ...actual,
        useSnackMessage: () => ({ snackSuccess }),
        DirectoryItemSelector: ({
            types,
            multiSelect,
            inline,
            onSelectionChange,
        }: ComponentProps<typeof DirectoryItemSelector>) =>
            inline &&
            multiSelect &&
            types.join() === 'MODIFICATION' && (
                <button type="button" onClick={() => onSelectionChange?.(sources)}>
                    Select A and B
                </button>
            ),
        DndTable: ({ useFieldArrayOutput, ...props }: ComponentProps<typeof DndTable>) => (
            <>
                <actual.DndTable {...props} useFieldArrayOutput={useFieldArrayOutput} />
                <button type="button" onClick={() => useFieldArrayOutput.move(1, 0)}>
                    Move B first
                </button>
            </>
        ),
    };
});

function renderDialog() {
    const { wrapper } = createTestContext();
    render(
        <IntlProvider locale="fr" messages={appMessages.fr}>
            <ImportCompositeModificationsDialog workspaceId={workspaceId} targetStep={targetStep} onClose={onClose} />
        </IntlProvider>,
        { wrapper }
    );
}

function click(name: string) {
    fireEvent.click(screen.getByRole('button', { name }));
}

describe('ImportCompositeModificationsDialog', () => {
    beforeEach(() => vi.clearAllMocks());

    it('splits a mixed selection by default in the chosen order and waits for the server', async () => {
        const received = vi.fn();
        const pending = Promise.withResolvers<void>();
        server.use(
            http.post(importUrl, async ({ request }) => {
                received(Object.fromEntries(new URL(request.url).searchParams), await request.json());
                await pending.promise;
                return new HttpResponse(null, { status: 200 });
            })
        );
        renderDialog();
        expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled();
        click('Select A and B');
        click('Suivant');
        expect(screen.getByRole('radio', { name: 'Identiques' })).toBeChecked();
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        click('Move B first');
        click('Valider');
        await waitFor(() =>
            expect(received).toHaveBeenCalledExactlyOnceWith({ action: 'SPLIT', targetStep }, [
                { id: sources[1].id },
                { id: sources[0].id },
            ])
        );
        expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled();
        expect(onClose).not.toHaveBeenCalled();
        expect(snackSuccess).not.toHaveBeenCalled();
        pending.resolve();
        await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
        expect(snackSuccess).toHaveBeenCalledOnce();
    });

    it('requires names for INSERT and keeps the renamed selection after an error', async () => {
        const received = vi.fn();
        server.use(
            http.post(importUrl, async ({ request }) => {
                received(Object.fromEntries(new URL(request.url).searchParams), await request.json());
                return HttpResponse.json({ status: 404, detail: 'Missing source' }, { status: 404 });
            })
        );
        renderDialog();
        click('Select A and B');
        click('Suivant');
        fireEvent.click(screen.getByRole('radio', { name: 'Composites' }));
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        const firstName = screen.getByDisplayValue('A');
        fireEvent.change(firstName, { target: { value: '   ' } });
        expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled();
        fireEvent.change(firstName, { target: { value: 'New A' } });
        click('Move B first');
        click('Valider');
        await waitFor(() =>
            expect(received).toHaveBeenCalledExactlyOnceWith({ action: 'INSERT', targetStep }, [
                { id: sources[1].id, name: 'B' },
                { id: sources[0].id, name: 'New A' },
            ])
        );
        await waitFor(() => expect(screen.getByRole('button', { name: 'Valider' })).toBeEnabled());
        expect(screen.getByDisplayValue('New A')).toBeEnabled();
        expect(onClose).not.toHaveBeenCalled();
        expect(snackSuccess).not.toHaveBeenCalled();
    });

    it('keeps the selection when going back and cancels without saving', () => {
        const received = vi.fn();
        server.use(http.post(importUrl, received));
        renderDialog();
        click('Select A and B');
        click('Suivant');
        click('Précédent');
        expect(screen.getByRole('button', { name: 'Suivant' })).toBeEnabled();
        click('Annuler');
        expect(onClose).toHaveBeenCalledOnce();
        expect(received).not.toHaveBeenCalled();
    });
});
