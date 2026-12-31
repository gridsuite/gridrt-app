/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import type { TreeViewFinderNodeProps } from '@gridsuite/commons-ui';
import messages from 'shared/translations/en/common.json';
import { CaseSelectorField } from '../CaseSelectorField';

const SELECTED_NODE = { id: '11111111-2222-3333-4444-555555555555', name: 'myCase' } as TreeViewFinderNodeProps;

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    DirectoryItemSelector: ({
        open,
        types,
        onClose,
    }: {
        open: boolean;
        types: string[];
        onClose: (nodes: TreeViewFinderNodeProps[]) => void;
    }) =>
        open ? (
            <div data-testid="directory-item-selector" data-types={types.join(',')}>
                <button type="button" onClick={() => onClose([SELECTED_NODE])}>
                    validate
                </button>
                <button type="button" onClick={() => onClose([])}>
                    cancel
                </button>
            </div>
        ) : null,
}));

function renderField(props: Partial<Parameters<typeof CaseSelectorField>[0]> = {}) {
    const onChange = vi.fn();
    render(
        <IntlProvider locale="en" messages={messages}>
            <CaseSelectorField selectedCase={null} onChange={onChange} {...props} />
        </IntlProvider>
    );
    return { onChange };
}

describe('CaseSelectorField', () => {
    it('opens the gridexplore selector restricted to cases and returns the selected case', () => {
        const { onChange } = renderField();

        fireEvent.click(screen.getByPlaceholderText('Select a case'));
        expect(screen.getByTestId('directory-item-selector')).toHaveAttribute('data-types', 'CASE');

        fireEvent.click(screen.getByRole('button', { name: 'validate' }));
        expect(onChange).toHaveBeenCalledWith({ id: SELECTED_NODE.id, name: 'myCase' });
        expect(screen.queryByTestId('directory-item-selector')).not.toBeInTheDocument();
    });

    it('keeps the previous case when the selector is cancelled', () => {
        const { onChange } = renderField();

        fireEvent.click(screen.getByPlaceholderText('Select a case'));
        fireEvent.click(screen.getByRole('button', { name: 'cancel' }));

        expect(onChange).not.toHaveBeenCalled();
    });

    it('displays the selected case name', () => {
        renderField({ selectedCase: { id: SELECTED_NODE.id, name: 'myCase' } });

        expect(screen.getByDisplayValue('myCase')).toBeInTheDocument();
    });

    it('does not open the selector when disabled', () => {
        renderField({ disabled: true });

        fireEvent.click(screen.getByPlaceholderText('Select a case'));

        expect(screen.queryByTestId('directory-item-selector')).not.toBeInTheDocument();
    });
});
