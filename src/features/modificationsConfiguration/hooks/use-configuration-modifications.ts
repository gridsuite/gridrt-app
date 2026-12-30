/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback } from 'react';
import {
    ModificationTargetStep,
    useLazyGetConfigurationModificationsQuery,
    useLazyGetWorkspaceModificationsQuery,
} from 'shared/api/snapshot-refiner-api';

/**
 * The configuration whose modifications are shown: the active NOMINAL one, the one of a workspace,
 * or none when the user has no workspace, each step then having no modification.
 */
export type ModificationsSource = { type: 'nominal' } | { type: 'workspace'; workspaceId: string } | { type: 'none' };

/**
 * Loads the modifications of a step of the configuration of the given source.
 */
export function useConfigurationModifications(source: ModificationsSource) {
    const sourceType = source.type;
    const workspaceId = source.type === 'workspace' ? source.workspaceId : undefined;
    const [loadNominalModifications, nominalResult] = useLazyGetConfigurationModificationsQuery();
    const [loadWorkspaceModifications, workspaceResult] = useLazyGetWorkspaceModificationsQuery();
    const { currentData, isFetching, isError } = workspaceId === undefined ? nominalResult : workspaceResult;
    const hasConfiguration = sourceType !== 'none';

    const loadModifications = useCallback(
        async (targetStep: ModificationTargetStep) => {
            if (workspaceId !== undefined) {
                await loadWorkspaceModifications({ workspaceId, targetStep });
            } else if (sourceType === 'nominal') {
                await loadNominalModifications({ targetStep });
            }
        },
        [loadNominalModifications, loadWorkspaceModifications, sourceType, workspaceId]
    );

    return {
        loadModifications,
        modifications: hasConfiguration && !isError ? (currentData ?? []) : [],
        isFetching: hasConfiguration && isFetching,
    };
}
