/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { describe, expect, it } from 'vitest';
import { displayDuration, isValidDate } from '../processHistorySummaryUtils';

describe('process history summary utilities', () => {
    it('validates optional dates and rounds elapsed seconds up', () => {
        expect(isValidDate(undefined)).toBe(false);
        expect(isValidDate('not a date')).toBe(false);
        expect(isValidDate('2026-01-01T10:00:00Z')).toBe(true);
        expect(displayDuration('2026-01-01T10:00:00Z', '2026-01-01T10:00:00.001Z')).toBe('00:00:01');
    });

    it('omits duration when either date is missing or the end precedes the start', () => {
        expect(displayDuration(undefined, '2026-01-01T10:00:00Z')).toBeNull();
        expect(displayDuration('2026-01-01T10:00:01Z', '2026-01-01T10:00:00Z')).toBeNull();
    });
});
