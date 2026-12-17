/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useSnackMessage } from '@gridsuite/commons-ui';
import { Grid } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { ModificationTargetStep, useLazyGetConfigurationModificationsQuery } from 'shared/api/snapshot-refiner-api';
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

export default function ModificationsConfiguration() {
    const { snackError } = useSnackMessage();
    const [selectedTargetStep, setSelectedTargetStep] = useState<ModificationTargetStep>(
        modificationConfigurations[0].id
    );
    const [loadModifications, { currentData, isFetching, isError }] = useLazyGetConfigurationModificationsQuery();

    useEffect(() => {
        loadModifications({ targetStep: modificationConfigurations[0].id }).catch(() => {
            snackError({ messageId: 'getConfigurationModifications' });
        });
    }, [loadModifications, snackError]);

    const handleSelectConfiguration = async (targetStep: ModificationTargetStep) => {
        setSelectedTargetStep(targetStep);
        await loadModifications({ targetStep });
    };

    const reFetchModifications = useCallback(() => {
        loadModifications({ targetStep: selectedTargetStep }, false).catch(() => {
            snackError({ messageId: 'getConfigurationModifications' });
        });
    }, [loadModifications, selectedTargetStep, snackError]);

    return (
        <Grid container spacing={2} wrap="nowrap" sx={{ height: '100%', overflow: 'hidden' }}>
            <Grid size={2} sx={{ height: '100%', overflow: 'hidden' }}>
                <ModificationsConfigurationSidebar
                    configurations={modificationConfigurations}
                    selectedTargetStep={selectedTargetStep}
                    onSelectConfiguration={handleSelectConfiguration}
                />
            </Grid>
            <Grid size="grow" sx={{ height: '100%', minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
                <ModificationsConfigurationContent
                    modifications={isError ? [] : (currentData ?? [])}
                    isFetching={isFetching}
                    currentTargetStep={selectedTargetStep}
                    reFetchModifications={reFetchModifications}
                />
            </Grid>
        </Grid>
    );
}
