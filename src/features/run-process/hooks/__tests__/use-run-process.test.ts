/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProcessType } from '../../../../shared/api/snapshot-refiner-api';
import { type SelectedCase, useRunProcess } from '../use-run-process';

const mocks = vi.hoisted(() => ({
    runFromCase: vi.fn(),
}));

vi.mock('shared/api/snapshot-refiner-api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../../../../shared/api/snapshot-refiner-api')>()),
    useRunFromCaseMutation: () => [
        mocks.runFromCase,
        {
            isLoading: false,
            isSuccess: false,
            reset: vi.fn(),
        },
    ],
}));

const SELECTED_CASE: SelectedCase = { id: '11111111-2222-3333-4444-555555555555', name: 'myCase' };

describe('useRunProcess', () => {
    it.each([ProcessType.Auto, ProcessType.Manual])(
        'runs the process on the selected gridexplore case with %s processType',
        async (processType) => {
            mocks.runFromCase.mockResolvedValue(undefined);

            const { result } = renderHook(() => useRunProcess(processType));

            act(() => {
                result.current.selectCase(SELECTED_CASE);
            });

            expect(result.current.canRun).toBe(true);
            expect(result.current.selectedCase).toEqual(SELECTED_CASE);

            await act(async () => {
                await result.current.run();
            });

            expect(mocks.runFromCase).toHaveBeenCalledWith({
                caseUuid: SELECTED_CASE.id,
                processType,
            });
        }
    );

    it('does not run when no case is selected', async () => {
        mocks.runFromCase.mockClear();
        const { result } = renderHook(() => useRunProcess(ProcessType.Manual));

        expect(result.current.canRun).toBe(false);

        await act(async () => {
            await result.current.run();
        });

        expect(mocks.runFromCase).not.toHaveBeenCalled();
    });

    it('clears the selected case on reset', () => {
        const { result } = renderHook(() => useRunProcess(ProcessType.Manual));

        act(() => {
            result.current.selectCase(SELECTED_CASE);
        });
        act(() => {
            result.current.reset();
        });

        expect(result.current.selectedCase).toBeNull();
    });
});
