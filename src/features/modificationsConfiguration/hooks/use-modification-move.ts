/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { MoveModificationsFn, NetworkModificationMetadata, useSnackMessage } from '@gridsuite/commons-ui';
import { useCallback, useState } from 'react';
import { ModificationTargetStep, useMoveModificationMutation } from 'shared/api/snapshot-refiner-api';
import { toRtkQueryError } from 'shared/lib/error';

type UseModificationMoveParams = {
    /** the workspace whose modifications are moved, nothing being moved without workspace */
    workspaceId?: string;
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
    currentTargetStep: ModificationTargetStep;
};

export function useModificationMove({
    workspaceId,
    modifications,
    isFetching,
    currentTargetStep,
}: UseModificationMoveParams) {
    const { snackWarning } = useSnackMessage();
    const [moveModification, { isLoading: isMoving }] = useMoveModificationMutation();
    const [dragRows, setDragRows] = useState<NetworkModificationMetadata[] | null>(null);
    const isDragging = dragRows !== null;
    const isDragStale = isDragging && (isFetching || dragRows !== modifications);

    const onRowDragEnd = () => {
        setDragRows(null);
        if (isDragStale) {
            snackWarning({ messageId: 'ModificationConfigDragStale' });
        }
    };

    const onMoveModifications = useCallback<MoveModificationsFn>(
        async (moves) => {
            if (workspaceId === undefined) {
                return undefined;
            }
            try {
                return await moves.reduce<Promise<unknown>>(async (previous, modificationMoveInfos) => {
                    await previous;
                    return moveModification({
                        workspaceId,
                        targetStep: currentTargetStep,
                        modificationMoveInfos,
                    }).unwrap();
                }, Promise.resolve());
            } catch (error) {
                // The shared table rolls back the move and displays the error
                throw toRtkQueryError(error);
            }
        },
        [currentTargetStep, moveModification, workspaceId]
    );

    return {
        isMoving,
        isDragging,
        modifications: dragRows ?? modifications,
        onRowDragStart: () => setDragRows(modifications),
        onRowDragEnd,
        onMoveModifications: isDragStale || workspaceId === undefined ? undefined : onMoveModifications,
    };
}
