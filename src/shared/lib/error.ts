/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { parseError } from '@gridsuite/commons-ui';

export function getErrorMessage(error: unknown): string | null {
    if (error instanceof Error) {
        return error.message;
    }
    if (error instanceof Object && 'message' in error) {
        if (
            typeof error.message === 'string' ||
            typeof error.message === 'number' ||
            typeof error.message === 'boolean'
        ) {
            return `${error.message}`;
        }
        return JSON.stringify(error.message ?? undefined) ?? null;
    }
    if (typeof error === 'string') {
        return error;
    }
    return JSON.stringify(error ?? undefined) ?? null;
}

/**
 * Converts an RTK Query rejection (e.g. from `.unwrap()`) into an `Error` usable by commons-ui `snackWithFallback`:
 * RTK Query errors are plain objects without `message`, which would otherwise be shown as "unknown error".
 */
export function toRtkQueryError(error: unknown): Error {
    return typeof error === 'object' && error !== null && 'data' in error
        ? parseError(JSON.stringify(error.data))
        : new Error(getErrorMessage(error) ?? undefined);
}
