/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProcessType } from '../../../../shared/api/snapshot-refiner-api';
import { useRunProcess } from '../use-run-process';

const mocks = vi.hoisted(() => ({
    runSnapshotRefiner: vi.fn(),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../../../shared/api/snapshot-refiner-api')>()),
    useRunSnapshotRefinerMutation: () => [
        mocks.runSnapshotRefiner,
        {
            isLoading: false,
            isSuccess: false,
            reset: vi.fn(),
        },
    ],
}));

describe('useRunProcess', () => {
    it('passes AUTO processType to the run mutation', async () => {
        mocks.runSnapshotRefiner.mockResolvedValue(undefined);

        const { result } = renderHook(() => useRunProcess(ProcessType.Auto));
        const file = new File(['test'], 'case.xiidm', { type: 'application/xml' });

        act(() => {
            result.current.selectFile(file);
        });

        await act(async () => {
            await result.current.run();
        });

        expect(mocks.runSnapshotRefiner).toHaveBeenCalledWith({
            caseFile: file,
            processType: ProcessType.Auto,
        });
    });

    it('passes MANUAL processType to the run mutation', async () => {
        mocks.runSnapshotRefiner.mockResolvedValue(undefined);

        const { result } = renderHook(() => useRunProcess(ProcessType.Manual));
        const file = new File(['test'], 'case.xiidm', { type: 'application/xml' });

        act(() => {
            result.current.selectFile(file);
        });

        await act(async () => {
            await result.current.run();
        });

        expect(mocks.runSnapshotRefiner).toHaveBeenCalledWith({
            caseFile: file,
            processType: ProcessType.Manual,
        });
    });
});
