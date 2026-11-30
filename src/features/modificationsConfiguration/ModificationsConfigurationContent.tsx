/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    BASE_MODIFICATION_TABLE_COLUMNS,
    getEditableModificationDialogs,
    MenuSection,
    MODIFICATION_TYPES,
    ModificationDialog,
    ModificationType,
    NameCellRenderer,
    NameHeaderRenderer,
    NetworkModificationMetadata,
    NetworkModificationsMenu,
    NetworkModificationsTable,
} from '@gridsuite/commons-ui';
import { Box, Button, Stack } from '@mui/material';
import { ComponentProps, useCallback, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
    ModificationTargetStep,
    useCreateModificationMutation,
    type CreateModificationApiArg,
} from 'shared/api/snapshot-refiner-api';

const columnsDefinition = [
    {
        id: BASE_MODIFICATION_TABLE_COLUMNS.NAME.id,
        header: NameHeaderRenderer,
        cell: NameCellRenderer,
        minSize: 160,
    },
];

type CreateModificationHandler = NonNullable<ComponentProps<typeof ModificationDialog>['onCreate']>;

export default function ModificationsConfigurationContent({
    modifications,
    isFetching,
    currentTargetStep,
    reFetchModifications,
}: Readonly<{
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
    currentTargetStep: ModificationTargetStep;
    reFetchModifications: () => void;
}>) {
    const intl = useIntl();
    const [selectedModification, setSelectedModification] = useState<NetworkModificationMetadata>();
    const editableModificationDialogs = useMemo(() => getEditableModificationDialogs(intl), [intl]);
    const [openNetworkModificationsMenu, setOpenNetworkModificationsMenu] = useState(false);
    const [newModificationType, setNewModificationType] = useState<ModificationType>();
    const buttonAddRef = useRef<HTMLButtonElement>(null);
    const [createModification] = useCreateModificationMutation();

    const editModification = useCallback(async (modification: NetworkModificationMetadata) => {
        setSelectedModification(modification);
    }, []);

    const handleEditModificationClose = useCallback(() => {
        setSelectedModification(undefined);
    }, []);

    const handleNewModificationClose = useCallback(() => {
        setNewModificationType(undefined);
    }, []);

    const handleCreateModification = useCallback<CreateModificationHandler>(
        async (dto: CreateModificationApiArg['body']) => {
            await createModification({ targetStep: currentTargetStep, body: dto }).unwrap();
        },
        [createModification, currentTargetStep]
    );

    const modificationMenuSelected = (id: ModificationType) => {
        setOpenNetworkModificationsMenu(false);
        setNewModificationType(id);
    };

    const handleNewModification = useCallback(() => {
        setOpenNetworkModificationsMenu(true);
    }, []);

    const handleCloseNetworkModificationMenu = () => {
        setOpenNetworkModificationsMenu(false);
    };

    const menuDefinition: MenuSection[] = [
        {
            id: 'SubstationVoltageLevelModifications',
            items: [
                {
                    id: 'SUBSTATION',
                    label: 'SUBSTATION',
                    subItems: [
                        {
                            id: MODIFICATION_TYPES.SUBSTATION_CREATION.type,
                            label: 'menu.create',
                        },
                    ],
                },
            ],
        },
    ];

    return (
        <>
            <Stack sx={{ flex: 1, minWidth: 0, minHeight: 0, px: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', py: 2 }}>
                    <Button variant="contained" ref={buttonAddRef} onClick={handleNewModification}>
                        <FormattedMessage id="ModificationConfigAddModification" />
                    </Button>
                </Box>
                <NetworkModificationsTable
                    columns={columnsDefinition}
                    handleCellClick={editModification}
                    modifications={modifications}
                    isFetchingModifications={isFetching}
                    onRowDragStart={() => undefined}
                    onRowDragEnd={() => undefined}
                    onSelectedRowsChange={() => undefined}
                    isRowDragDisabled
                    highlightedModificationUuid={null}
                    studyUuid={null}
                    isImpactedByNotification={() => false}
                    pendingState={false}
                    modificationToEditLabel={null}
                />
            </Stack>
            {/* Edit existing modification */}
            {selectedModification && (
                <ModificationDialog
                    open={!!selectedModification}
                    onClose={handleEditModificationClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={selectedModification.uuid}
                    // We can force to not undefined because if there is a selectedModification it means it is editable
                    // and then a configuration will be associated
                    {...editableModificationDialogs.get(selectedModification.type)!}
                />
            )}
            <NetworkModificationsMenu
                open={openNetworkModificationsMenu}
                onClose={handleCloseNetworkModificationMenu}
                onItemClick={modificationMenuSelected}
                anchorEl={buttonAddRef.current}
                menuSections={menuDefinition}
            />
            {/* Add new modification */}
            {newModificationType && (
                <ModificationDialog
                    open={!!newModificationType}
                    onClose={handleNewModificationClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={undefined}
                    onCreate={handleCreateModification}
                    {...editableModificationDialogs.get(newModificationType)}
                />
            )}
        </>
    );
}
