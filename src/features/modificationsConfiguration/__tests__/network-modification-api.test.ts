/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from 'test-utils/msw/server';
import { fetchNetworkModification, updateNetworkModification } from '../api/network-modification-api';

const MODIFICATION_UUID = '00000000-0000-0000-0000-000000000001';
const MODIFICATION_URL = `http://localhost/api/gateway/study/v1/network-modifications/${MODIFICATION_UUID}`;

describe('network modification api', () => {
    it('fetches a network modification by its uuid', async () => {
        const modification = { uuid: MODIFICATION_UUID, type: 'SUBSTATION_CREATION' };
        server.use(http.get(MODIFICATION_URL, () => HttpResponse.json(modification)));

        const response = await fetchNetworkModification(MODIFICATION_UUID);

        await expect(response.json()).resolves.toEqual(modification);
    });

    it('updates a network modification with the given body', async () => {
        const body = JSON.stringify({ type: 'SUBSTATION_CREATION', equipmentId: 'S1' });
        let receivedBody: string | undefined;
        server.use(
            http.put(MODIFICATION_URL, async ({ request }) => {
                receivedBody = await request.text();
                return new HttpResponse(null, { status: 200 });
            })
        );

        await updateNetworkModification({ modificationUuid: MODIFICATION_UUID, body });

        expect(receivedBody).toBe(body);
    });

    it('rejects when the update fails', async () => {
        server.use(http.put(MODIFICATION_URL, () => new HttpResponse('error', { status: 500 })));

        await expect(updateNetworkModification({ modificationUuid: MODIFICATION_UUID, body: '{}' })).rejects.toThrow(
            'error'
        );
    });
});
