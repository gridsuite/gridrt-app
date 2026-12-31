/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    GetEditableModificationDialogs,
    ModificationDialog,
    ModificationType,
    NetworkModificationMetadata,
    NetworkModificationsMenu,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { ComponentProps, useCallback, useMemo, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import {
    ModificationTargetStep,
    useCreateWorkspaceModificationMutation,
    type CreateWorkspaceModificationApiArg,
} from 'shared/api/snapshot-refiner-api';
import { ImportCompositeModificationsDialog } from './components/ImportCompositeModificationsDialog';
import { createMenuDefinitionType } from './createMenuDefinition.type';
import { ModificationsConfigurationTable } from './ModificationsConfigurationTable';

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
    const selectedDialog = selectedModification && editableModificationDialogs.get(selectedModification.type);
    const [openNetworkModificationsMenu, setOpenNetworkModificationsMenu] = useState(false);
    const [isImportOpen, setIsImportOpen] = useState(false);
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
            <ModificationsConfigurationTable
                workspaceId={workspaceId}
                onEdit={openModification}
                onImport={() => setIsImportOpen(true)}
                handleNewModification={handleNewModification}
                buttonAddRef={buttonAddRef}
                modifications={modifications}
                isFetching={isFetching}
                currentTargetStep={currentTargetStep}
            />
            {isEditable && isImportOpen && (
                <ImportCompositeModificationsDialog
                    workspaceId={workspaceId}
                    targetStep={currentTargetStep}
                    onClose={() => setIsImportOpen(false)}
                />
            )}
            {/* Edit existing modification, or only show it when not editable */}
            {selectedModification && selectedDialog && (
                <ModificationDialog
                    open
                    onClose={handleModificationClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={selectedModification.uuid}
                    isReadOnly={!isEditable}
                    {...selectedDialog}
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
                    onCreate={handleCreateModification}
                    {...newModificationDialog}
                />
            )}
        </>
    );
}
