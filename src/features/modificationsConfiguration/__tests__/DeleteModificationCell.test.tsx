/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import messages from 'shared/translations/en/common.json';
import { ModificationType } from '@gridsuite/commons-ui';
import { DeleteModificationCell } from '../DeleteModificationCell';
import { ModificationDeletionContext } from '../modification-deletion-context';

const row: ComponentProps<typeof DeleteModificationCell>['row'] = {
    original: {
        uuid: '00000000-0000-0000-0000-000000000001',
        type: ModificationType.SUBSTATION_CREATION,
        date: new Date('2026-01-01'),
        stashed: false,
        activated: true,
        description: '',
        messageType: '',
        messageValues: '{}',
    },
};

describe('DeleteModificationCell', () => {
    it('targets its own modification without propagating the click to the row', () => {
        const onDelete = vi.fn();
        const onRowClick = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ModificationDeletionContext.Provider value={{ disabled: false, hasSelection: false, onDelete }}>
                    <div role="presentation" onClick={onRowClick}>
                        <DeleteModificationCell row={row} />
                    </div>
                </ModificationDeletionContext.Provider>
            </IntlProvider>
        );
        const button = screen.getByRole('button', { name: 'Delete modification' });
        expect(button).toHaveStyle({ opacity: '0' });
        fireEvent.click(button);
        expect(onDelete).toHaveBeenCalledWith([row.original]);
        expect(onRowClick).not.toHaveBeenCalled();
    });

    it('does not allow deletion when disabled', () => {
        const onDelete = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ModificationDeletionContext.Provider value={{ disabled: true, hasSelection: false, onDelete }}>
                    <DeleteModificationCell row={row} />
                </ModificationDeletionContext.Provider>
            </IntlProvider>
        );
        const button = screen.getByRole('button', { name: 'Delete modification' });
        expect(button).toBeDisabled();
        fireEvent.click(button);
        expect(onDelete).not.toHaveBeenCalled();
    });
});
