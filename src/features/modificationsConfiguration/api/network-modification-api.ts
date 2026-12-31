/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { UUID } from 'node:crypto';
import { backendFetch, backendFetchText, safeEncodeURIComponent } from '@gridsuite/commons-ui';

const PREFIX_STUDY_SERVER_QUERIES = `${import.meta.env.VITE_API_GATEWAY}/study`;

// TODO: these study-server routes are deprecated
const getNetworkModificationUrl = (modificationUuid: UUID) =>
    `${PREFIX_STUDY_SERVER_QUERIES}/v1/network-modifications/${safeEncodeURIComponent(modificationUuid)}`;

export function fetchNetworkModification(modificationUuid: UUID): Promise<Response> {
    return backendFetch(getNetworkModificationUrl(modificationUuid));
}

export function updateNetworkModification({ modificationUuid, body }: { modificationUuid: UUID; body: string }) {
    return backendFetchText(getNetworkModificationUrl(modificationUuid), {
        method: 'PUT',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body,
    });
}
