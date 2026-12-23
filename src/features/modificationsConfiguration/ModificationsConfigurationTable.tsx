/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    BASE_MODIFICATION_TABLE_COLUMNS,
    DragHandleRenderer,
    NameCellRenderer,
    NameHeaderRenderer,
    NetworkModificationMetadata,
    NetworkModificationsTable,
    networkModificationTableStyles,
    SelectCellRenderer,
    SelectHeaderRenderer,
} from '@gridsuite/commons-ui';
import { Delete as DeleteIcon, KeyboardArrowDown } from '@mui/icons-material';
import { Box, Button, Divider, IconButton, Stack, Tooltip } from '@mui/material';
import { ComponentProps, RefObject, useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
    ModificationTargetStep,
    useDeleteModificationsMutation,
    useMoveModificationMutation,
} from 'shared/api/snapshot-refiner-api';
import { buttonStyles } from 'shared/style/button';
import { DeleteDialog } from 'shared/ui/DeleteDialog';
import { DeleteModificationCell } from './DeleteModificationCell';
import { ModificationDeletionContext } from './modification-deletion-context';

type ModificationTableProps = ComponentProps<typeof NetworkModificationsTable>;

const createColumns = (hasSelection: boolean): ModificationTableProps['columns'] => [
    { id: BASE_MODIFICATION_TABLE_COLUMNS.DRAG_HANDLE.id, cell: DragHandleRenderer, size: 24, minSize: 24 },
    {
        id: BASE_MODIFICATION_TABLE_COLUMNS.SELECT.id,
        header: SelectHeaderRenderer,
        cell: SelectCellRenderer,
        size: 32,
        minSize: 32,
        meta: { cellStyle: networkModificationTableStyles.columnCell.select },
    },
    {
        id: BASE_MODIFICATION_TABLE_COLUMNS.NAME.id,
        header: NameHeaderRenderer,
        cell: NameCellRenderer,
        meta: {
            cellStyle: {
                ...networkModificationTableStyles.columnCell.modificationName,
                ...(hasSelection && { cursor: 'default' }),
            },
        },
        minSize: 160,
    },
    { id: 'delete', size: 40, minSize: 40, cell: DeleteModificationCell },
];

type ModificationsConfigurationTableProps = {
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
    currentTargetStep: ModificationTargetStep;
    onEdit: (modification: NetworkModificationMetadata) => void;
    handleNewModification: () => void;
    buttonAddRef: RefObject<HTMLButtonElement | null>;
};

export function ModificationsConfigurationTable({
    modifications,
    isFetching,
    currentTargetStep,
    onEdit,
    handleNewModification,
    buttonAddRef,
}: Readonly<ModificationsConfigurationTableProps>) {
    const intl = useIntl();
    const [deleteModifications, { isLoading: isDeleting }] = useDeleteModificationsMutation();
    const [moveModification, { isLoading: isMoving }] = useMoveModificationMutation();
    const [selectedRows, setSelectedRows] = useState<NetworkModificationMetadata[]>([]);
    const [deletionTargets, setDeletionTargets] = useState<string[] | null>(null);
    const [isConfirmingDeletion, setIsConfirmingDeletion] = useState(false);
    const [modificationUuidsToReset, setModificationUuidsToReset] =
        useState<ModificationTableProps['modificationUuidsToReset']>();
    const [isDragging, setIsDragging] = useState(false);

    const isPending = isDeleting || isMoving;
    const isTableDisabled = isFetching || isPending || deletionTargets !== null;
    const isActionDisabled = isTableDisabled || isDragging;
    const hasSelection = selectedRows.length > 0;
    const deletionCount = deletionTargets?.length ?? 0;

    const columns = useMemo(() => createColumns(hasSelection), [hasSelection]);

    const editModification = useCallback(
        (modification: NetworkModificationMetadata) => {
            if (!isActionDisabled && !hasSelection) {
                onEdit(modification);
            }
        },
        [isActionDisabled, hasSelection, onEdit]
    );

    const openDeleteDialog = useCallback(
        (rows: NetworkModificationMetadata[]) => {
            if (!isActionDisabled && rows.length > 0) {
                setDeletionTargets(rows.map(({ uuid }) => uuid));
            }
        },
        [isActionDisabled]
    );

    const deletionActions = useMemo(
        () => ({ disabled: isActionDisabled, hasSelection, onDelete: openDeleteDialog }),
        [isActionDisabled, hasSelection, openDeleteDialog]
    );

    const confirmDeletion = async () => {
        if (isPending || isConfirmingDeletion || !deletionTargets?.length) {
            return;
        }
        setIsConfirmingDeletion(true);
        try {
            const result = await deleteModifications({ uuids: deletionTargets.join(',') });
            if (!result.error) {
                setModificationUuidsToReset(selectedRows.map(({ uuid }) => uuid));
                setSelectedRows([]);
                setDeletionTargets(null);
            }
        } finally {
            setIsConfirmingDeletion(false);
        }
    };

    const handleMoveModifications = useCallback<NonNullable<ModificationTableProps['onMoveModifications']>>(
        (moves) =>
            moves.reduce<Promise<unknown>>(
                (previous, modificationMoveInfos) =>
                    previous.then(() =>
                        moveModification({ targetStep: currentTargetStep, modificationMoveInfos }).unwrap()
                    ),
                Promise.resolve()
            ),
        [currentTargetStep, moveModification]
    );

    return (
        <Stack spacing={2} sx={{ height: '100%' }}>
            {/* There is a margin inside NetworkModificationsTable so we need this little margin to align with the button */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', mr: 1 }}>
                <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                <Tooltip title={<FormattedMessage id="ModificationConfigDeleteSelected" />}>
                    <Box component="span" sx={{ display: 'inline-flex' }}>
                        <IconButton
                            sx={{ padding: '8px', justifyContent: 'center', alignItems: 'center' }}
                            aria-label={intl.formatMessage({ id: 'ModificationConfigDeleteSelected' })}
                            disabled={!hasSelection || isActionDisabled}
                            onClick={() => openDeleteDialog(selectedRows)}
                        >
                            <DeleteIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                    </Box>
                </Tooltip>
                <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                <Button
                    variant="contained"
                    ref={buttonAddRef}
                    onClick={handleNewModification}
                    endIcon={<KeyboardArrowDown />}
                    sx={{ ...buttonStyles.defaultButton, ml: '8px' }}
                >
                    <FormattedMessage id="ModificationConfigAddModification" />
                </Button>
            </Box>
            <ModificationDeletionContext.Provider value={deletionActions}>
                <NetworkModificationsTable
                    columns={columns}
                    handleCellClick={editModification}
                    modifications={modifications}
                    isFetchingModifications={isFetching}
                    onRowDragStart={() => setIsDragging(true)}
                    onRowDragEnd={() => setIsDragging(false)}
                    onSelectedRowsChange={setSelectedRows}
                    onMoveModifications={handleMoveModifications}
                    isRowDragDisabled={isTableDisabled}
                    isDisabled={isTableDisabled}
                    modificationUuidsToReset={modificationUuidsToReset}
                    highlightedModificationUuid={null}
                    isImpactedByNotification={() => false}
                    pendingState={isPending}
                    modificationToEditLabel={null}
                />
            </ModificationDeletionContext.Provider>
            <DeleteDialog
                open={deletionTargets !== null}
                title={<FormattedMessage id="ModificationConfigDeleteDialogTitle" values={{ count: deletionCount }} />}
                isDeleting={isDeleting}
                onClose={() => setDeletionTargets(null)}
                onConfirm={confirmDeletion}
            >
                <FormattedMessage id="ModificationConfigDeleteDialogContent" values={{ count: deletionCount }} />
            </DeleteDialog>
        </Stack>
    );
}
