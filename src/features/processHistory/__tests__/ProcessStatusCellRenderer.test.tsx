/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';
import { ProcessStatusCellRenderer } from 'features/processHistory/components/renderers/process-status-cell-renderer';
import { Status } from 'shared/api/snapshot-refiner-api';
import messages from 'shared/translations/en/common.json';

describe('ProcessStatusCellRenderer', () => {
    it.each([
        [Status.Scheduled, 'Scheduled'],
        [Status.Running, 'Running'],
        [Status.Failed, 'Failed'],
        [Status.Completed, 'Success'],
    ])('displays the translated label of the %s status', (status, expectedLabel) => {
        render(
            <IntlProvider locale="en" messages={messages}>
                <ProcessStatusCellRenderer value={status} />
            </IntlProvider>
        );

        expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    });
});
