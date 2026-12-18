/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, you can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { MuiStyles } from '@gridsuite/commons-ui';

export const buttonStyles = {
    defaultButton: {
        flexShrink: 0,
        whiteSpace: 'nowrap',
        typography: 'subtitle2',
    },
} as const satisfies MuiStyles;
