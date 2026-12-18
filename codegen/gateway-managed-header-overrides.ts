/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

const GATEWAY_MANAGED_HEADERS = new Set(['userId', 'roles']);

export const gatewayManagedHeaderOverrides = [
    {
        pattern: /.*/,
        parameterFilter: (parameterName: string, parameterDefinition: { in: string }) =>
            !(parameterDefinition.in === 'header' && GATEWAY_MANAGED_HEADERS.has(parameterName)),
    },
];
