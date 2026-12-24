/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Alert, Box, Button, Stack } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import { useGetUserWorkspaceQuery } from 'shared/api/snapshot-refiner-api';
import { Loader } from 'shared/ui/Loader';
import { WorkspaceActions } from './components/WorkspaceActions';
import ModificationsConfiguration from './ModificationsConfiguration';

/**
 * The modifications configuration of the workspace of the user, in sandbox mode
 */
export default function WorkspaceModificationsConfiguration() {
    // null when the user has no workspace yet
    const { data, isLoading, isError, refetch } = useGetUserWorkspaceQuery();
    const workspace = data ?? undefined;
    const workspaceId = workspace?.id;

    if (isLoading) {
        return <Loader />;
    }

    if (isError && data === undefined) {
        return (
            <Alert
                severity="error"
                action={
                    <Button color="inherit" size="small" onClick={() => refetch()}>
                        <FormattedMessage id="workspace.retry" />
                    </Button>
                }
            >
                <FormattedMessage id="workspace.loadingError" />
            </Alert>
        );
    }

    return (
        <Stack spacing={2} sx={{ height: '100%' }}>
            <WorkspaceActions workspace={workspace} />
            <Box sx={{ flex: 1, minHeight: 0 }}>
                {/* remounted when the workspace changes, so that its modifications are loaded from the first step */}
                <ModificationsConfiguration
                    key={workspaceId}
                    source={workspaceId === undefined ? { type: 'none' } : { type: 'workspace', workspaceId }}
                />
            </Box>
        </Stack>
    );
}
