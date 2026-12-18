/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useState } from 'react';
import type { UUID } from 'node:crypto';
import { ProcessType, useRunFromCaseMutation } from 'shared/api/snapshot-refiner-api';

export type SelectedCase = {
    id: UUID;
    name: string;
};

export function useRunProcess(processType: ProcessType) {
    const [selectedCase, setSelectedCase] = useState<SelectedCase | null>(null);
    const [runFromCase, result] = useRunFromCaseMutation();

    const selectCase = (newSelectedCase: SelectedCase | null) => {
        setSelectedCase(newSelectedCase);
    };

    const canRun = Boolean(selectedCase);

    const run = async () => {
        if (!selectedCase) {
            return;
        }
        // errors (e.g. no read access on the case) surface via the global RTK Query error middleware (snackbar)
        await runFromCase({ caseUuid: selectedCase.id, processType });
    };

    const reset = () => {
        setSelectedCase(null);
        result.reset();
    };

    return { selectedCase, canRun, run, reset, result, selectCase };
}
