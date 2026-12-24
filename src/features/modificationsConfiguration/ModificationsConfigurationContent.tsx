/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    BASE_MODIFICATION_TABLE_COLUMNS,
    GetEditableModificationDialogs,
    ModificationDialog,
    ModificationType,
    NameCellRenderer,
    NameHeaderRenderer,
    NetworkModificationMetadata,
    NetworkModificationsMenu,
    NetworkModificationsTable,
    networkModificationTableStyles,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { KeyboardArrowDown } from '@mui/icons-material';
import { Box, Button, Stack } from '@mui/material';
import { ComponentProps, useCallback, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
    ModificationTargetStep,
    useCreateWorkspaceModificationMutation,
    type CreateWorkspaceModificationApiArg,
} from 'shared/api/snapshot-refiner-api';
import { buttonStyles } from 'shared/style/button';
import { createMenuDefinitionType } from './createMenuDefinition.type';

const columnsDefinition = [
    {
        id: BASE_MODIFICATION_TABLE_COLUMNS.NAME.id,
        header: NameHeaderRenderer,
        cell: NameCellRenderer,
        meta: {
            cellStyle: networkModificationTableStyles.columnCell.modificationName,
        },
        minSize: 160,
    },
];

type CreateModificationHandler = NonNullable<ComponentProps<typeof ModificationDialog>['onCreate']>;

/**
 * The modifications of a step, editable only within a workspace, otherwise shown read-only
 */
export default function ModificationsConfigurationContent({
    workspaceId,
    modifications,
    isFetching,
    currentTargetStep,
    reFetchModifications,
}: Readonly<{
    workspaceId?: string;
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
    currentTargetStep: ModificationTargetStep;
    reFetchModifications: () => void;
}>) {
    const intl = useIntl();
    const { snackSuccess } = useSnackMessage();
    const [selectedModification, setSelectedModification] = useState<NetworkModificationMetadata>();
    const editableModificationDialogs = useMemo(() => GetEditableModificationDialogs(intl), [intl]);
    const [openNetworkModificationsMenu, setOpenNetworkModificationsMenu] = useState(false);
    const [newModificationType, setNewModificationType] = useState<ModificationType>();
    const newModificationDialog = newModificationType && editableModificationDialogs.get(newModificationType);
    const buttonAddRef = useRef<HTMLButtonElement>(null);
    const [createModification] = useCreateWorkspaceModificationMutation();
    const isEditable = workspaceId !== undefined;

    const openModification = useCallback((modification: NetworkModificationMetadata) => {
        setSelectedModification(modification);
    }, []);

    const handleModificationClose = useCallback(() => {
        setSelectedModification(undefined);
    }, []);

    const handleNewModificationClose = useCallback(() => {
        setNewModificationType(undefined);
    }, []);

    const handleCreateModification = useCallback<CreateModificationHandler>(
        async (dto: CreateWorkspaceModificationApiArg['body']) => {
            if (workspaceId === undefined) {
                return;
            }
            await createModification({ workspaceId, targetStep: currentTargetStep, body: dto }).unwrap();
            snackSuccess({
                messageTxt: intl.formatMessage({ id: 'createModification.message.succeeded' }),
            });
        },
        [createModification, currentTargetStep, intl, snackSuccess, workspaceId]
    );

    const modificationMenuSelected = (id: string) => {
        const modificationType = Object.values(ModificationType).find((type) => type === id);
        setOpenNetworkModificationsMenu(false);
        setNewModificationType(modificationType);
    };

    const handleNewModification = useCallback(() => {
        setOpenNetworkModificationsMenu(true);
    }, []);

    const handleCloseNetworkModificationMenu = () => {
        setOpenNetworkModificationsMenu(false);
    };

    return (
        <>
            <Stack spacing={2} sx={{ height: '100%' }}>
                {isEditable && (
                    // There is a margin inside NetworkModificationsTable so we need this little margin to align with the button
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mr: 1 }}>
                        <Button
                            variant="contained"
                            ref={buttonAddRef}
                            onClick={handleNewModification}
                            endIcon={<KeyboardArrowDown />}
                            sx={buttonStyles.defaultButton}
                        >
                            <FormattedMessage id="ModificationConfigAddModification" />
                        </Button>
                    </Box>
                )}
                <NetworkModificationsTable
                    columns={columnsDefinition}
                    handleCellClick={openModification}
                    modifications={modifications}
                    isFetchingModifications={isFetching}
                    onRowDragStart={() => undefined}
                    onRowDragEnd={() => undefined}
                    onSelectedRowsChange={() => undefined}
                    isRowDragDisabled
                    highlightedModificationUuid={null}
                    isImpactedByNotification={() => false}
                    pendingState={false}
                    modificationToEditLabel={null}
                />
            </Stack>
            {/* Edit existing modification, or only show it when not editable */}
            {selectedModification && (
                <ModificationDialog
                    open={!!selectedModification}
                    onClose={handleModificationClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={selectedModification.uuid}
                    isReadOnly={!isEditable}
                    {...editableModificationDialogs.get(selectedModification.type)!}
                />
            )}
            {isEditable && (
                <NetworkModificationsMenu
                    open={openNetworkModificationsMenu}
                    onClose={handleCloseNetworkModificationMenu}
                    onItemClick={modificationMenuSelected}
                    anchorEl={buttonAddRef.current}
                    menuSections={createMenuDefinitionType}
                />
            )}
            {/* Add new modification */}
            {isEditable && newModificationDialog && (
                <ModificationDialog
                    open={!!newModificationType}
                    onClose={handleNewModificationClose}
                    onUpdated={reFetchModifications}
                    onCreate={handleCreateModification}
                    {...newModificationDialog}
                />
            )}
        </>
    );
}
