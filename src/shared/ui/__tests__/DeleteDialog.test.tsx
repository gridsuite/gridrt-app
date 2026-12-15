/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import { appMessages } from 'app/config/app-messages';
import { DeleteDialog } from '../DeleteDialog';

describe('DeleteDialog', () => {
    it('renders the dialog and handles cancel and confirm actions', () => {
        const onClose = vi.fn();
        const onConfirm = vi.fn();
        render(
            <IntlProvider locale="en" messages={appMessages.en}>
                <DeleteDialog open title="Confirm deletion" isDeleting={false} onClose={onClose} onConfirm={onConfirm}>
                    Permanent deletion
                </DeleteDialog>
            </IntlProvider>
        );
        expect(screen.getByRole('dialog', { name: 'Confirm deletion' })).toBeVisible();
        expect(screen.getByText('Permanent deletion')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(onClose).toHaveBeenCalledOnce();
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    it('blocks actions and escape dismissal while deleting', () => {
        const onClose = vi.fn();
        const onConfirm = vi.fn();
        render(
            <IntlProvider locale="en" messages={appMessages.en}>
                <DeleteDialog open title="Confirm deletion" isDeleting onClose={onClose} onConfirm={onConfirm}>
                    Permanent deletion
                </DeleteDialog>
            </IntlProvider>
        );
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        expect(onClose).not.toHaveBeenCalled();
        expect(onConfirm).not.toHaveBeenCalled();
    });
});
