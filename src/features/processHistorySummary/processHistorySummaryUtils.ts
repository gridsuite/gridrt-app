/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

export function isValidDate(value?: string): value is string {
    return Boolean(value && Number.isFinite(new Date(value).getTime()));
}

export function formatDuration(elapsed: number): string {
    const seconds = Math.ceil(elapsed / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export function displayDuration(startedAt?: string, completedAt?: string): string | null {
    if (!isValidDate(startedAt) || !isValidDate(completedAt)) return null;
    const elapsed = new Date(completedAt).getTime() - new Date(startedAt).getTime();
    if (elapsed < 0) return null;
    return formatDuration(elapsed);
}
