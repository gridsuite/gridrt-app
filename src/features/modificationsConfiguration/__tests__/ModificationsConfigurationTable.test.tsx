/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ComposedModificationMetadata, ModificationType, NetworkModificationsTable } from '@gridsuite/commons-ui';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ComponentProps, createRef } from 'react';
import { IntlProvider } from 'react-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import messagesEn from 'shared/translations/en/common.json';
import messagesFr from 'shared/translations/fr/common.json';
import { DeleteModificationCell } from '../DeleteModificationCell';
import { ModificationsConfigurationTable } from '../ModificationsConfigurationTable';

type TableProps = ComponentProps<typeof NetworkModificationsTable>;
const WORKSPACE_ID = 'workspace-1';
const mocks = vi.hoisted(() => ({
    deleteModifications: vi.fn(),
    moveModification: vi.fn(),
    tableProps: null as TableProps | null,
    isDeleting: false,
    isMoving: false,
    onEdit: vi.fn(),
    onImport: vi.fn(),
    onAdd: vi.fn(),
    snackWarning: vi.fn(),
}));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    BASE_MODIFICATION_TABLE_COLUMNS: {
        DRAG_HANDLE: { id: 'dragHandle' },
        SELECT: { id: 'select' },
        NAME: { id: 'modificationName' },
    },
    DragHandleRenderer: () => null,
    SelectCellRenderer: () => null,
    SelectHeaderRenderer: () => null,
    NameCellRenderer: () => null,
    NameHeaderRenderer: () => null,
    networkModificationTableStyles: { columnCell: { select: {}, modificationName: {} } },
    useSnackMessage: () => ({ snackWarning: mocks.snackWarning }),
    NetworkModificationsTable: (props: TableProps) => {
        mocks.tableProps = props;
        const { modifications } = props;
        return (
            <div data-testid="modifications-table">
                {modifications.map((modification) => (
                    <DeleteModificationCell key={modification.uuid} row={{ original: modification }} />
                ))}
            </div>
        );
    },
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('shared/api/snapshot-refiner-api')>()),
    useDeleteModificationsMutation: () => [mocks.deleteModifications, { isLoading: mocks.isDeleting }],
    useMoveModificationMutation: () => [mocks.moveModification, { isLoading: mocks.isMoving }],
}));

const rows: ComposedModificationMetadata[] = [
    {
        uuid: '00000000-0000-0000-0000-000000000001',
        rowKey: '00000000-0000-0000-0000-000000000001',
        type: ModificationType.SUBSTATION_CREATION,
        date: new Date('2026-01-01'),
        stashed: false,
        activated: true,
        description: '',
        messageType: '',
        messageValues: '{}',
        subModifications: [],
    },
    {
        uuid: '00000000-0000-0000-0000-000000000002',
        rowKey: '00000000-0000-0000-0000-000000000002',
        type: ModificationType.SUBSTATION_CREATION,
        date: new Date('2026-01-01'),
        stashed: false,
        activated: true,
        description: '',
        messageType: '',
        messageValues: '{}',
        subModifications: [],
    },
];

function getTableProps() {
    if (!mocks.tableProps) {
        throw new Error('The modification table has not rendered');
    }
    return mocks.tableProps;
}

function renderTable(
    props: Partial<ComponentProps<typeof ModificationsConfigurationTable>> = {},
    locale: 'en' | 'fr' = 'en'
) {
    const buttonAddRef = createRef<HTMLButtonElement>();
    const table = (overrides: typeof props) => (
        <IntlProvider
            locale={locale}
            messages={{
                ...(locale === 'en' ? messagesEn : messagesFr),
                cancel: locale === 'en' ? 'Cancel' : 'Annuler',
                DeleteFromMenu: locale === 'en' ? 'Delete' : 'Supprimer',
            }}
        >
            <ModificationsConfigurationTable
                modifications={rows}
                isFetching={false}
                currentTargetStep={ModificationTargetStep.ESTIM_MODIFICATIONS}
                onEdit={mocks.onEdit}
                onImport={mocks.onImport}
                handleNewModification={mocks.onAdd}
                buttonAddRef={buttonAddRef}
                workspaceId={WORKSPACE_ID}
                {...overrides}
            />
        </IntlProvider>
    );
    const { rerender } = render(table(props));
    return (updatedProps: typeof props) => rerender(table({ ...props, ...updatedProps }));
}

describe('ModificationsConfigurationTable', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.tableProps = null;
        mocks.isDeleting = false;
        mocks.isMoving = false;
        mocks.deleteModifications.mockResolvedValue({ data: undefined });
        mocks.moveModification.mockReturnValue({ unwrap: () => Promise.resolve() });
    });

    it('configures drag, selection, name and a rightmost delete column', () => {
        renderTable();
        expect(getTableProps().columns.map(({ id }) => id)).toEqual([
            'dragHandle',
            'select',
            'modificationName',
            'delete',
        ]);
        expect(getTableProps().isRowDragDisabled).toBe(false);
        expect(screen.getByRole('button', { name: 'Delete selected modifications' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Add modification' })).toBeEnabled();
    });

    it('only opens the GridExplore import when the workspace table is ready', () => {
        const rerender = renderTable({ isFetching: true });
        const button = screen.getByRole('button', { name: 'Import from GridExplore' });
        expect(button).toBeDisabled();
        rerender({ isFetching: false });
        fireEvent.click(button);
        expect(mocks.onImport).toHaveBeenCalledOnce();
    });

    it('only allows to open the modifications without workspace', () => {
        renderTable({ workspaceId: undefined });

        expect(getTableProps().columns.map(({ id }) => id)).toEqual(['modificationName']);
        expect(getTableProps().isRowDragDisabled).toBe(true);
        expect(getTableProps().onMoveModifications).toBeUndefined();
        expect(screen.queryByRole('button', { name: 'Add modification' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Import from GridExplore' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Delete selected modifications' })).not.toBeInTheDocument();

        act(() => getTableProps().handleCellClick(rows[0]));
        expect(mocks.onEdit).toHaveBeenCalledExactlyOnceWith(rows[0]);
    });

    it.each([
        ['en', 'Delete modification', 'Cancel'],
        ['fr', 'Supprimer la modification', 'Annuler'],
    ] as const)('opens and cancels row deletion in %s without deleting or editing', async (locale, label, cancel) => {
        renderTable({}, locale);
        fireEvent.click(screen.getAllByRole('button', { name: label })[0]);
        expect(screen.getByRole('dialog')).toBeVisible();
        expect(mocks.deleteModifications).not.toHaveBeenCalled();
        expect(mocks.onEdit).not.toHaveBeenCalled();
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: cancel }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(mocks.deleteModifications).not.toHaveBeenCalled();
    });

    it('deletes only the clicked row without passing a target step', async () => {
        renderTable();
        fireEvent.click(screen.getAllByRole('button', { name: 'Delete modification' })[1]);
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
        await waitFor(() =>
            expect(mocks.deleteModifications).toHaveBeenCalledWith({
                workspaceId: WORKSPACE_ID,
                uuids: [rows[1].uuid],
            })
        );
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(screen.getByRole('button', { name: 'Delete selected modifications' })).toBeDisabled();
    });

    it('hides all row delete buttons until the selection is cleared', () => {
        renderTable();
        expect(screen.getAllByRole('button', { name: 'Delete modification' })).toHaveLength(rows.length);

        act(() => getTableProps().onSelectedRowsChange([rows[0]], false));
        expect(screen.queryByRole('button', { name: 'Delete modification' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Delete selected modifications' })).toBeEnabled();

        act(() => getTableProps().onSelectedRowsChange([], false));
        expect(screen.getAllByRole('button', { name: 'Delete modification' })).toHaveLength(rows.length);
        expect(screen.getByRole('button', { name: 'Delete selected modifications' })).toBeDisabled();
    });

    it('blocks opening any modification while a row is selected and restores it when deselected', () => {
        renderTable();
        act(() => getTableProps().onSelectedRowsChange([rows[0]], false));
        act(() => {
            getTableProps().handleCellClick(rows[0]);
            getTableProps().handleCellClick(rows[1]);
        });
        expect(mocks.onEdit).not.toHaveBeenCalled();

        act(() => getTableProps().onSelectedRowsChange([], false));
        act(() => getTableProps().handleCellClick(rows[1]));
        expect(mocks.onEdit).toHaveBeenCalledExactlyOnceWith(rows[1]);
    });

    it.each([1, 2])('confirms deletion of %s selected rows', async (count) => {
        renderTable();
        const selection = rows.slice(0, count);
        const uuids = selection.map(({ uuid }) => uuid);
        act(() => getTableProps().onSelectedRowsChange(selection, false));
        fireEvent.click(screen.getByRole('button', { name: 'Delete selected modifications' }));
        expect(mocks.deleteModifications).not.toHaveBeenCalled();
        expect(getTableProps().isRowDragDisabled).toBe(true);
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(mocks.deleteModifications).toHaveBeenCalledWith({ workspaceId: WORKSPACE_ID, uuids });
        expect(getTableProps().modificationUuidsToReset).toEqual(uuids);
        expect(screen.getByRole('button', { name: 'Delete selected modifications' })).toBeDisabled();
    });

    it('keeps the deletion count visible while the dialog closes', () => {
        renderTable();
        act(() => getTableProps().onSelectedRowsChange(rows, false));
        fireEvent.click(screen.getByRole('button', { name: 'Delete selected modifications' }));
        const dialog = screen.getByRole('dialog');
        fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

        expect(dialog).toHaveTextContent('Delete 2 modifications');
        expect(getTableProps().isRowDragDisabled).toBe(false);
    });

    it('keeps the confirmation and selection when deletion fails', async () => {
        mocks.deleteModifications.mockResolvedValue({ error: { status: 500 } });
        renderTable();
        act(() => getTableProps().onSelectedRowsChange(rows, false));
        fireEvent.click(screen.getByRole('button', { name: 'Delete selected modifications' }));
        fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(mocks.deleteModifications).toHaveBeenCalledOnce());
        expect(screen.getByRole('dialog')).toBeVisible();
        expect(getTableProps().modificationUuidsToReset).toBeUndefined();
    });

    it('guards against repeated confirmation while deletion is pending', async () => {
        let finish!: (value: { data: undefined }) => void;
        mocks.deleteModifications.mockReturnValue(
            new Promise<{ data: undefined }>((resolve) => {
                finish = resolve;
            })
        );
        renderTable();
        fireEvent.click(screen.getAllByRole('button', { name: 'Delete modification' })[0]);
        const confirm = within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' });
        fireEvent.click(confirm);
        fireEvent.click(confirm);
        expect(mocks.deleteModifications).toHaveBeenCalledOnce();
        await act(async () => finish({ data: undefined }));
    });

    it.each(['isFetching', 'isDeleting', 'isMoving'] as const)('blocks table actions when %s', (busyState) => {
        mocks.isDeleting = busyState === 'isDeleting';
        mocks.isMoving = busyState === 'isMoving';
        renderTable({ isFetching: busyState === 'isFetching' });
        expect(getTableProps().isRowDragDisabled).toBe(true);
        expect(screen.getAllByRole('button', { name: 'Delete modification' })[0]).toBeDisabled();
        act(() => getTableProps().handleCellClick(rows[0]));
        expect(mocks.onEdit).not.toHaveBeenCalled();
    });

    it('prevents editing during a drag and enables it afterwards', () => {
        renderTable();
        act(() => getTableProps().onRowDragStart());
        act(() => getTableProps().handleCellClick(rows[0]));
        expect(mocks.onEdit).not.toHaveBeenCalled();
        act(() => getTableProps().onRowDragEnd());
        act(() => getTableProps().handleCellClick(rows[0]));
        expect(mocks.onEdit).toHaveBeenCalledWith(rows[0]);
    });

    it.each([
        ['a reordered list', [...rows].reverse(), false],
        ['a shorter list', rows.slice(0, 1), false],
        ['a pending refresh', rows, true],
    ] as const)('cancels a drag if there is %s', (_scenario, modifications, isFetching) => {
        const updateTable = renderTable();
        act(() => getTableProps().onRowDragStart());
        updateTable({ modifications, isFetching });

        expect(getTableProps().modifications).toBe(rows);
        expect(getTableProps().onMoveModifications).toBeUndefined();
        act(() => getTableProps().onRowDragEnd());

        expect(getTableProps().modifications).toBe(modifications);
        expect(mocks.moveModification).not.toHaveBeenCalled();
        expect(mocks.snackWarning).toHaveBeenCalledExactlyOnceWith({ messageId: 'ModificationConfigDragStale' });
    });

    it.each(Object.values(ModificationTargetStep))('forwards a single move for step %s', async (targetStep) => {
        renderTable({ currentTargetStep: targetStep });
        const move = { modificationUuid: rows[0].uuid, sourceCompositeUuid: null, insertBeforeUuid: null };
        act(() => getTableProps().onRowDragStart());
        const { onRowDragEnd, onMoveModifications } = getTableProps();
        await act(async () => {
            onRowDragEnd();
            await onMoveModifications!([move]);
        });
        expect(mocks.moveModification).toHaveBeenCalledExactlyOnceWith({
            workspaceId: WORKSPACE_ID,
            targetStep,
            modificationMoveInfos: move,
        });
    });

    it('waits for each move to succeed before sending the next one', async () => {
        const firstMove = Promise.withResolvers<void>();
        mocks.moveModification.mockReturnValueOnce({ unwrap: () => firstMove.promise });
        renderTable();
        const moves = [{ modificationUuid: rows[0].uuid }, { modificationUuid: rows[1].uuid }];
        await act(async () => {
            const completion = getTableProps().onMoveModifications!(moves);
            await waitFor(() => expect(mocks.moveModification).toHaveBeenCalledOnce());
            firstMove.resolve();
            await completion;
        });
        expect(mocks.moveModification).toHaveBeenCalledTimes(2);
        expect(mocks.moveModification).toHaveBeenNthCalledWith(2, {
            workspaceId: WORKSPACE_ID,
            targetStep: ModificationTargetStep.ESTIM_MODIFICATIONS,
            modificationMoveInfos: moves[1],
        });
    });

    it('propagates move failures so the shared table can roll back and notify', async () => {
        const error = new Error('Move failed');
        mocks.moveModification.mockReturnValue({ unwrap: () => Promise.reject(error) });
        renderTable();
        await act(async () => {
            const moves = [{ modificationUuid: rows[0].uuid }, { modificationUuid: rows[1].uuid }];
            await expect(getTableProps().onMoveModifications!(moves)).rejects.toThrow('Move failed');
        });
        expect(mocks.moveModification).toHaveBeenCalledOnce();
    });

    it('passes structured RTK Query errors to the shared table as problem details', async () => {
        mocks.moveModification.mockReturnValue({
            unwrap: vi.fn().mockRejectedValue({
                status: 400,
                data: {
                    status: 400,
                    detail: 'The target modification no longer exists.',
                    server: 'snapshot-refiner-server',
                    timestamp: '2026-12-23T20:00:00Z',
                    traceId: 'trace-123',
                },
            }),
        });
        renderTable();
        await act(async () => {
            await expect(
                getTableProps().onMoveModifications!([{ modificationUuid: rows[0].uuid }])
            ).rejects.toMatchObject({
                message: 'The target modification no longer exists.',
                serverName: 'snapshot-refiner-server',
                traceId: 'trace-123',
            });
        });
    });
});
