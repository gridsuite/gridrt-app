/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useState } from 'react';
import { ProcessType, useRunSnapshotRefinerMutation } from 'shared/api/snapshot-refiner-api';

export function useRunProcess(processType: ProcessType) {
    const [caseFile, setCaseFile] = useState<File | null>(null);
    const [runSnapshotRefiner, result] = useRunSnapshotRefinerMutation();

    const selectFile = (file: File | null) => {
        setCaseFile(file);
    };

    const canRun = Boolean(caseFile);

    const run = async () => {
        if (!caseFile) {
            return;
        }
        // errors surface via the global RTK Query error middleware (snackbar)
        await runSnapshotRefiner({ caseFile, processType });
    };

    const reset = () => {
        setCaseFile(null);
        result.reset();
    };

    return { caseFile, canRun, run, reset, result, selectFile };
}
