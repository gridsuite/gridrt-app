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
    useCreateModificationMutation,
    type CreateModificationApiArg,
} from 'shared/api/snapshot-refiner-api';
import { useLazyGetNetworkModificationQuery, useUpdateNetworkModificationMutation } from 'shared/api/explore-api';
import { createMenuDefinitionType } from './createMenuDefinition.type';
import { ModificationsConfigurationTable } from './ModificationsConfigurationTable';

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
    const { snackSuccess } = useSnackMessage();
    const [selectedModification, setSelectedModification] = useState<NetworkModificationMetadata>();
    const editableModificationDialogs = useMemo(() => GetEditableModificationDialogs(intl), [intl]);
    const [openNetworkModificationsMenu, setOpenNetworkModificationsMenu] = useState(false);
    const [newModificationType, setNewModificationType] = useState<ModificationType>();
    const newModificationDialog = newModificationType && editableModificationDialogs.get(newModificationType);
    const buttonAddRef = useRef<HTMLButtonElement>(null);
    const [createModification] = useCreateModificationMutation();
    const [getNetworkModification] = useLazyGetNetworkModificationQuery();
    const [updateNetworkModification] = useUpdateNetworkModificationMutation();

    const fetchModification = useCallback(
        async (modificationUuid: string) => {
            const response = await getNetworkModification({ elementUuid: modificationUuid }).unwrap();
            const responseBody = typeof response === 'string' ? response : JSON.stringify(response);
            return new Response(responseBody);
        },
        [getNetworkModification]
    );

    const updateModification = useCallback(
        ({ modificationUuid, body }: { modificationUuid: string; body: string }) =>
            updateNetworkModification({ elementUuid: modificationUuid, body }).unwrap(),
        [updateNetworkModification]
    );

    const editModification = useCallback((modification: NetworkModificationMetadata) => {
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
            snackSuccess({
                messageTxt: intl.formatMessage({ id: 'createModification.message.succeeded' }),
            });
        },
        [createModification, currentTargetStep, intl, snackSuccess]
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
                onEdit={editModification}
                handleNewModification={handleNewModification}
                buttonAddRef={buttonAddRef}
                modifications={modifications}
                isFetching={isFetching}
                currentTargetStep={currentTargetStep}
            />
            {/* Edit existing modification */}
            {selectedModification && (
                <ModificationDialog
                    open={!!selectedModification}
                    onClose={handleEditModificationClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={selectedModification.uuid}
                    fetchModification={fetchModification}
                    updateModification={updateModification}
                    {...editableModificationDialogs.get(selectedModification.type)!}
                />
            )}
            <NetworkModificationsMenu
                open={openNetworkModificationsMenu}
                onClose={handleCloseNetworkModificationMenu}
                onItemClick={modificationMenuSelected}
                anchorEl={buttonAddRef.current}
                menuSections={createMenuDefinitionType}
            />
            {/* Add new modification */}
            {newModificationDialog && (
                <ModificationDialog
                    open={!!newModificationType}
                    onClose={handleNewModificationClose}
                    onCreate={handleCreateModification}
                    fetchModification={fetchModification}
                    updateModification={updateModification}
                    {...newModificationDialog}
                />
            )}
        </>
    );
}
