/*
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 * SPDX-License-Identifier: MPL-2.0
 */
import { Box, Typography } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import { PropsWithChildren } from 'react';

export default function QuickInfo({ titleKey, children }: Readonly<PropsWithChildren<{ titleKey: string }>>) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                <FormattedMessage id={titleKey} />
            </Typography>
            <Typography variant="body2">{children}</Typography>
        </Box>
    );
}
