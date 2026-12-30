/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { NetworkModificationMetadata } from '@gridsuite/commons-ui';
import { useCallback, useState } from 'react';
import { useDeleteModificationsMutation } from 'shared/api/snapshot-refiner-api';

type UseModificationDeletionParams = {
    /** the workspace whose modifications are deleted */
    workspaceId?: string;
    onSuccess: () => void;
};

export function useModificationDeletion({ workspaceId, onSuccess }: UseModificationDeletionParams) {
    const [deleteModifications, { isLoading: isDeleting }] = useDeleteModificationsMutation();
    const [deletionTargets, setDeletionTargets] = useState<string[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isConfirmingDeletion, setIsConfirmingDeletion] = useState(false);

    const openDialog = useCallback((rows: NetworkModificationMetadata[]) => {
        if (rows.length > 0) {
            setDeletionTargets(rows.map(({ uuid }) => uuid));
            setIsDialogOpen(true);
        }
    }, []);

    const closeDialog = useCallback(() => setIsDialogOpen(false), []);

    const confirm = async () => {
        if (
            workspaceId === undefined ||
            !isDialogOpen ||
            isDeleting ||
            isConfirmingDeletion ||
            deletionTargets.length === 0
        ) {
            return;
        }
        setIsConfirmingDeletion(true);
        try {
            const result = await deleteModifications({ workspaceId, uuids: deletionTargets });
            if (!result.error) {
                onSuccess();
                closeDialog();
            }
        } finally {
            setIsConfirmingDeletion(false);
        }
    };

    return {
        isDeleting,
        isDialogOpen,
        count: deletionTargets.length,
        openDialog,
        closeDialog,
        confirm,
    };
}
