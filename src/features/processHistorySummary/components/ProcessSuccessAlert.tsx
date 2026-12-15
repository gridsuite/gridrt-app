/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Alert, AlertTitle, Typography } from '@mui/material';
import { FormattedMessage } from 'react-intl';

export default function ProcessSuccessAlert({ qualityLevel }: Readonly<{ qualityLevel?: number }>) {
    if (qualityLevel == null) {
        return (
            <Alert severity="success">
                <FormattedMessage id="processSummary.outcome.ok" />
            </Alert>
        );
    }

    return (
        <Alert severity="success">
            <AlertTitle>
                <FormattedMessage id="processSummary.outcome.ok" />
            </AlertTitle>
            <Typography variant="body2" color="text.secondary">
                <FormattedMessage id="processSummary.qualityLevel" values={{ qualityLevel }} />
            </Typography>
        </Alert>
    );
}
