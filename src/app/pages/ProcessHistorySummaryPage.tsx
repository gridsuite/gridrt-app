/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */
import { Link as RouterLink, useNavigate, useParams } from 'react-router';
import { FormattedMessage } from 'react-intl';
import { Breadcrumbs, Link, Stack, Typography } from '@mui/material';
import { useCallback } from 'react';
import { useSnackMessage } from '@gridsuite/commons-ui';
import ProcessHistorySummary from '../../features/processHistorySummary/ProcessHistorySummary';
import { useProcessDeletedListener } from '../../features/processHistorySummary/hooks/use-process-deleted-listener';

export default function ProcessHistorySummaryPage({
    parentPath,
    titleKey,
    showDiagnostic = false,
}: Readonly<{ parentPath: string; titleKey: string; showDiagnostic?: boolean }>) {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { snackInfo } = useSnackMessage();

    const onProcessDeleted = useCallback(() => {
        snackInfo({ headerId: 'processSummary.deleted' });
        // replace: the browser back button must not return to the deleted process
        navigate(parentPath, { replace: true });
    }, [navigate, parentPath, snackInfo]);

    useProcessDeletedListener(id, onProcessDeleted);

    if (!id) {
        return (
            <h1>
                <FormattedMessage id="PageNotFound" />
            </h1>
        );
    }

    return (
        <Stack spacing={2}>
            <Breadcrumbs separator="/" sx={{ typography: 'h5' }}>
                <Link component={RouterLink} to={parentPath} underline="hover" variant="h5">
                    <FormattedMessage id={titleKey} />
                </Link>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    <FormattedMessage id="ProcessSummary" />
                </Typography>
            </Breadcrumbs>
            <ProcessHistorySummary processId={id} showDiagnostic={showDiagnostic} />
        </Stack>
    );
}
