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
import { Delete as DeleteIcon, FileUpload, KeyboardArrowDown } from '@mui/icons-material';
import { Box, Button, Divider, IconButton, Stack, Tooltip } from '@mui/material';
import { ComponentProps, RefObject, useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import { buttonStyles } from 'shared/style/button';
import { DeleteDialog } from 'shared/ui/DeleteDialog';
import { DeleteModificationCell } from './DeleteModificationCell';
import { useModificationDeletion } from './hooks/use-modification-deletion';
import { useModificationMove } from './hooks/use-modification-move';
import { ModificationDeletionContext } from './modification-deletion-context';

type ModificationTableProps = ComponentProps<typeof NetworkModificationsTable>;

const createColumns = (hasSelection: boolean, isEditable: boolean): ModificationTableProps['columns'] => {
    const nameColumn: ModificationTableProps['columns'][number] = {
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
    };
    // the modifications that can not be edited can only be opened, not moved, selected nor deleted
    if (!isEditable) {
        return [nameColumn];
    }
    return [
        { id: BASE_MODIFICATION_TABLE_COLUMNS.DRAG_HANDLE.id, cell: DragHandleRenderer, size: 24, minSize: 24 },
        {
            id: BASE_MODIFICATION_TABLE_COLUMNS.SELECT.id,
            header: SelectHeaderRenderer,
            cell: SelectCellRenderer,
            size: 32,
            minSize: 32,
            meta: { cellStyle: networkModificationTableStyles.columnCell.select },
        },
        nameColumn,
        { id: 'delete', size: 40, minSize: 40, cell: DeleteModificationCell },
    ];
};

type ModificationsConfigurationTableProps = {
    /** the workspace whose modifications are edited, the modifications being read-only without workspace */
    workspaceId?: string;
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
    currentTargetStep: ModificationTargetStep;
    onEdit: (modification: NetworkModificationMetadata) => void;
    onImport: () => void;
    handleNewModification: () => void;
    buttonAddRef: RefObject<HTMLButtonElement | null>;
};

export function ModificationsConfigurationTable({
    workspaceId,
    modifications,
    isFetching,
    currentTargetStep,
    onEdit,
    onImport,
    handleNewModification,
    buttonAddRef,
}: Readonly<ModificationsConfigurationTableProps>) {
    const intl = useIntl();
    const isEditable = workspaceId !== undefined;
    const [selectedRows, setSelectedRows] = useState<NetworkModificationMetadata[]>([]);
    const [modificationUuidsToReset, setModificationUuidsToReset] =
        useState<ModificationTableProps['modificationUuidsToReset']>();
    const hasSelection = selectedRows.length > 0;
    const columns = useMemo(() => createColumns(hasSelection, isEditable), [hasSelection, isEditable]);

    const {
        isMoving,
        isDragging,
        modifications: displayedModifications,
        onRowDragStart,
        onRowDragEnd,
        onMoveModifications,
    } = useModificationMove({ workspaceId, modifications, isFetching, currentTargetStep });

    const {
        isDeleting,
        isDialogOpen: isDeleteDialogOpen,
        count: deletionCount,
        openDialog: openDeleteDialog,
        closeDialog: closeDeleteDialog,
        confirm: confirmDeletion,
    } = useModificationDeletion({
        workspaceId,
        onSuccess: () => {
            setModificationUuidsToReset(selectedRows.map(({ uuid }) => uuid));
            setSelectedRows([]);
        },
    });

    const isPending = isDeleting || isMoving;
    const isTableDisabled = isFetching || isPending || isDeleteDialogOpen;
    const isActionDisabled = isTableDisabled || isDragging;

    const editModification = useCallback(
        (modification: NetworkModificationMetadata) => {
            if (!isActionDisabled && !hasSelection) {
                onEdit(modification);
            }
        },
        [isActionDisabled, hasSelection, onEdit]
    );

    const deletionActions = useMemo(
        () => ({ disabled: isActionDisabled, hasSelection, onDelete: openDeleteDialog }),
        [isActionDisabled, hasSelection, openDeleteDialog]
    );

    return (
        <Stack spacing={2} sx={{ height: '100%' }}>
            {isEditable && (
                // There is a margin inside NetworkModificationsTable so we need this little margin to align with the button
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', gap: 1, mr: 1 }}>
                    <Tooltip title={<FormattedMessage id="importComposites.fromGridExplore" />}>
                        <Box component="span" sx={{ display: 'inline-flex' }}>
                            <IconButton
                                aria-label={intl.formatMessage({ id: 'importComposites.fromGridExplore' })}
                                disabled={isActionDisabled}
                                onClick={onImport}
                            >
                                <FileUpload fontSize="small" />
                            </IconButton>
                        </Box>
                    </Tooltip>
                    <Divider orientation="vertical" flexItem />
                    <Tooltip title={<FormattedMessage id="ModificationConfigDeleteSelected" />}>
                        <Box component="span" sx={{ display: 'inline-flex' }}>
                            <IconButton
                                aria-label={intl.formatMessage({ id: 'ModificationConfigDeleteSelected' })}
                                disabled={!hasSelection || isActionDisabled}
                                onClick={() => openDeleteDialog(selectedRows)}
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    </Tooltip>
                    <Divider orientation="vertical" flexItem />
                    <Button
                        variant="contained"
                        ref={buttonAddRef}
                        onClick={handleNewModification}
                        endIcon={<KeyboardArrowDown />}
                        sx={{ ...buttonStyles.defaultButton, ml: 1 }}
                    >
                        <FormattedMessage id="ModificationConfigAddModification" />
                    </Button>
                </Box>
            )}
            <ModificationDeletionContext.Provider value={deletionActions}>
                <NetworkModificationsTable
                    columns={columns}
                    handleCellClick={editModification}
                    modifications={displayedModifications}
                    isFetchingModifications={isFetching}
                    onRowDragStart={onRowDragStart}
                    onRowDragEnd={onRowDragEnd}
                    onSelectedRowsChange={setSelectedRows}
                    onMoveModifications={onMoveModifications}
                    isRowDragDisabled={!isEditable || isTableDisabled}
                    isDisabled={isTableDisabled}
                    modificationUuidsToReset={modificationUuidsToReset}
                    highlightedModificationUuid={null}
                    isImpactedByNotification={() => false}
                    pendingState={isPending}
                    modificationToEditLabel={null}
                />
            </ModificationDeletionContext.Provider>
            <DeleteDialog
                open={isDeleteDialogOpen}
                title={<FormattedMessage id="ModificationConfigDeleteDialogTitle" values={{ count: deletionCount }} />}
                isDeleting={isDeleting}
                onClose={closeDeleteDialog}
                onConfirm={confirmDeletion}
            >
                <FormattedMessage id="ModificationConfigDeleteDialogContent" values={{ count: deletionCount }} />
            </DeleteDialog>
        </Stack>
    );
}
