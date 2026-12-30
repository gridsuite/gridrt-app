/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Grid } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';
import { type ModificationsSource, useConfigurationModifications } from './hooks/use-configuration-modifications';
import ModificationsConfigurationContent from './ModificationsConfigurationContent';
import type { ModificationConfigurationItem } from './ModificationsConfigurationSidebar';
import ModificationsConfigurationSidebar from './ModificationsConfigurationSidebar';

const modificationConfigurations = [
    {
        id: ModificationTargetStep.ESTIM_MODIFICATIONS,
        title: 'ModificationConfigBeforeEstim',
        subTitle: 'ModificationConfigApplyAlways',
    },
    {
        id: ModificationTargetStep.LOADFLOW_MODIFICATIONS,
        title: 'ModificationConfigAfterEstim',
        subTitle: 'ModificationConfigApplyAlways',
    },
    {
        id: ModificationTargetStep.ESTIM_FALLBACK_MODIFICATIONS,
        title: 'ModificationConfigAfterEstim',
        subTitle: 'ModificationConfigApplyOnEstimDiv',
    },
    {
        id: ModificationTargetStep.LOADFLOW_FALLBACK_ESTIM_MODIFICATIONS,
        title: 'ModificationConfigBeforeEstim',
        subTitle: 'ModificationConfigApplyOnLoadflowDiv',
    },
    {
        id: ModificationTargetStep.LOADFLOW_FALLBACK_LOADFLOW_MODIFICATIONS,
        title: 'ModificationConfigAfterEstim',
        subTitle: 'ModificationConfigApplyOnLoadflowDiv',
    },
] satisfies ModificationConfigurationItem[];

/**
 * The modifications of each step of the configuration of the given source,
 * editable only for a workspace.
 */
export default function ModificationsConfiguration({ source }: Readonly<{ source: ModificationsSource }>) {
    const [selectedTargetStep, setSelectedTargetStep] = useState<ModificationTargetStep>(
        modificationConfigurations[0].id
    );
    const { loadModifications, modifications, isFetching } = useConfigurationModifications(source);

    // the request errors are notified by the RTK Query error middleware, only an unexpected error is logged here
    useEffect(() => {
        loadModifications(modificationConfigurations[0].id).catch((error) => console.error(error));
    }, [loadModifications]);

    const handleSelectConfiguration = async (targetStep: ModificationTargetStep) => {
        setSelectedTargetStep(targetStep);
        await loadModifications(targetStep);
    };

    const reFetchModifications = useCallback(() => {
        loadModifications(selectedTargetStep).catch((error) => console.error(error));
    }, [loadModifications, selectedTargetStep]);

    return (
        <Grid container spacing={2} sx={{ height: '100%' }}>
            <Grid size={2} sx={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
                <ModificationsConfigurationSidebar
                    configurations={modificationConfigurations}
                    selectedTargetStep={selectedTargetStep}
                    onSelectConfiguration={handleSelectConfiguration}
                />
            </Grid>
            <Grid size="grow" sx={{ height: '100%' }}>
                <ModificationsConfigurationContent
                    key={selectedTargetStep}
                    workspaceId={source.type === 'workspace' ? source.workspaceId : undefined}
                    modifications={modifications}
                    isFetching={isFetching}
                    currentTargetStep={selectedTargetStep}
                    reFetchModifications={reFetchModifications}
                />
            </Grid>
        </Grid>
    );
}
