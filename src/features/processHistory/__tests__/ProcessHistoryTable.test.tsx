/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { createRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import type { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import messages from 'shared/translations/en/common.json';
import ProcessHistoryTable from '../ProcessHistoryTable';

const captured = vi.hoisted(() => ({ props: null as AgGridReactProps | null }));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    CustomAGGrid: (props: AgGridReactProps) => {
        captured.props = props;
        return <div data-testid="process-grid" />;
    },
    useCustomAggridFilterContext: () => ({ getFilters: () => undefined }),
    useCustomAggridSortContext: () => ({ getSortConfig: () => undefined }),
    updateAgGridFilters: vi.fn(),
}));

describe('ProcessHistoryTable selection', () => {
    it('uses a left-hand checkbox column with a select-all header and stable row ids', () => {
        const onSelectionChange = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={createRef<AgGridReact>()}
                    onSelectionChange={onSelectionChange}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );

        expect(screen.getByTestId('process-grid')).toBeInTheDocument();
        expect(captured.props?.rowSelection).toEqual({
            mode: 'multiRow',
            checkboxes: true,
            headerCheckbox: true,
            selectAll: 'filtered',
            enableClickSelection: false,
            isRowSelectable: expect.any(Function),
        });
        expect(captured.props?.selectionColumnDef).toMatchObject({ width: 32 });
        expect(captured.props?.getRowId?.({ data: { processUuid: 'process-1' } } as never)).toBe('process-1');
    });

    it('shows row checkboxes while any row is selected, and hides them again when deselected', () => {
        const onSelectionChange = vi.fn();
        const gridRef = createRef<AgGridReact>();
        const { container, rerender } = render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={gridRef}
                    onSelectionChange={onSelectionChange}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );
        const wrapper = container.firstElementChild;
        const initialClass = wrapper?.className;

        expect(document.head.textContent).toContain('.ag-row:hover .ag-selection-checkbox');
        expect(document.head.textContent).toContain('.ag-header-cell:hover .ag-header-select-all');
        expect(document.head.textContent).toContain('.ag-header-select-all:has(input:checked){visibility:visible;}');
        expect(document.head.textContent).toContain(
            '.ag-header-select-all:has(input:indeterminate){visibility:visible;}'
        );
        expect(document.head.textContent).not.toContain('.ag-header-cell:has(:focus-visible) .ag-header-select-all');
        expect(document.head.textContent).toContain('.ag-row:hover .process-delete-icon');
        expect(document.head.textContent).toContain('.ag-row:has(:focus-visible) .ag-selection-checkbox');
        expect(document.head.textContent).toContain('.ag-row:has(:focus-visible) .process-delete-icon');
        expect(document.head.textContent).not.toContain('.ag-row:focus-within');

        act(() =>
            captured.props?.onSelectionChanged?.({
                api: { getSelectedRows: () => [{ processUuid: 'process-1' }, { processUuid: 'process-2' }] },
            } as never)
        );
        expect(onSelectionChange).toHaveBeenLastCalledWith(['process-1', 'process-2']);
        rerender(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={gridRef}
                    onSelectionChange={onSelectionChange}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );
        expect(wrapper?.className).toBe(initialClass);
        const selectedClass = wrapper?.className.split(' ').find((className) => className.startsWith('css-'));
        expect(document.head.textContent).toContain(`.${selectedClass} .ag-header-select-all{visibility:hidden;}`);

        act(() => captured.props?.onSelectionChanged?.({ api: { getSelectedRows: () => [] } } as never));
        expect(onSelectionChange).toHaveBeenLastCalledWith([]);
        rerender(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={gridRef}
                    onSelectionChange={onSelectionChange}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );
        expect(wrapper?.className).toBe(initialClass);
    });

    it('hides the row delete icon on hover while any row is selected', () => {
        const gridRef = {
            current: { api: { getSelectedRows: () => [{ processUuid: 'process-1' }], applyColumnState: vi.fn() } },
        };
        const { container } = render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={gridRef as never}
                    onSelectionChange={vi.fn()}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );
        const selectedClass = container.firstElementChild?.className
            .split(' ')
            .find((className) => className.startsWith('css-'));

        expect(document.head.textContent).toContain(`.${selectedClass} .process-delete-icon{visibility:hidden;}`);
        expect(document.head.textContent).not.toContain(`.${selectedClass} .ag-row:hover .process-delete-icon`);
    });

    it('does not include rows without a process UUID in the selection', () => {
        const onSelectionChange = vi.fn();
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[]}
                    isLoading={false}
                    gridRef={createRef<AgGridReact>()}
                    onSelectionChange={onSelectionChange}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={vi.fn()}
                />
            </IntlProvider>
        );

        act(() =>
            captured.props?.onSelectionChanged?.({
                api: { getSelectedRows: () => [{}, { processUuid: 'process-1' }] },
            } as never)
        );
        expect(onSelectionChange).toHaveBeenCalledWith(['process-1']);
    });
});

describe('ProcessHistoryTable row click', () => {
    const renderTable = (onProcessSummaryClick = vi.fn()) => {
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={createRef<AgGridReact>()}
                    onSelectionChange={vi.fn()}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={onProcessSummaryClick}
                />
            </IntlProvider>
        );
        return onProcessSummaryClick;
    };

    // builds a cell of the given column containing the given inner element, and returns the clicked target
    const makeCellTarget = (colId: string, innerHtml = '<span>value</span>') => {
        const cell = document.createElement('div');
        cell.className = 'ag-cell';
        cell.setAttribute('col-id', colId);
        cell.innerHTML = innerHtml;
        return cell.firstElementChild as Element;
    };

    const clickRow = (target: Element | null, ...data: [unknown?]) =>
        act(() =>
            captured.props?.onRowClicked?.({
                data: data.length ? data[0] : { processUuid: 'process-1' },
                event: { target },
            } as never)
        );

    it('shows a pointer cursor on rows', () => {
        renderTable();

        expect(document.head.textContent).toContain('.ag-row{cursor:pointer;}');
    });

    it('opens the process summary when a cell of the row is clicked', () => {
        const onProcessSummaryClick = renderTable();

        clickRow(makeCellTarget('caseName'));

        expect(onProcessSummaryClick).toHaveBeenCalledTimes(1);
        expect(onProcessSummaryClick).toHaveBeenCalledWith('process-1');
    });

    it('does not open the process summary when a row is selected', () => {
        const onProcessSummaryClick = vi.fn();
        const gridRef = {
            current: { api: { getSelectedRows: () => [{ processUuid: 'process-1' }], applyColumnState: vi.fn() } },
        };
        const { container } = render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessHistoryTable
                    executions={[{ processUuid: 'process-1' }]}
                    isLoading={false}
                    gridRef={gridRef as never}
                    onSelectionChange={vi.fn()}
                    onDeleteProcess={vi.fn()}
                    onDownloadClick={vi.fn()}
                    onProcessSummaryClick={onProcessSummaryClick}
                />
            </IntlProvider>
        );
        const selectedClass = container.firstElementChild?.className
            .split(' ')
            .find((className) => className.startsWith('css-'));

        // rows no longer look clickable while a selection exists
        expect(document.head.textContent).toContain(`.${selectedClass} .ag-row{cursor:default;}`);
        expect(document.head.textContent).not.toContain(`.${selectedClass} .ag-row{cursor:pointer;}`);

        clickRow(makeCellTarget('caseName'));

        expect(onProcessSummaryClick).not.toHaveBeenCalled();
    });

    it('does not open the process summary when an action button is clicked', () => {
        const onProcessSummaryClick = renderTable();

        // click on the icon inside the button, as a real click would target it
        clickRow(makeCellTarget('actions', '<button><svg></svg></button>').firstElementChild);
        clickRow(makeCellTarget('actions', '<button></button>'));

        expect(onProcessSummaryClick).not.toHaveBeenCalled();
    });

    it('does not open the process summary when the actions cell is clicked outside a button', () => {
        const onProcessSummaryClick = renderTable();

        // e.g. a disabled button (pointer-events: none) wrapped in its tooltip span
        clickRow(makeCellTarget('actions', '<span></span>'));

        expect(onProcessSummaryClick).not.toHaveBeenCalled();
    });

    it('does not open the process summary for a row without a process UUID', () => {
        const onProcessSummaryClick = renderTable();

        clickRow(makeCellTarget('caseName'), {});
        clickRow(makeCellTarget('caseName'), undefined);

        expect(onProcessSummaryClick).not.toHaveBeenCalled();
    });
});
