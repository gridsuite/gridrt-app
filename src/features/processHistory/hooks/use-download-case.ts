/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useCallback, useState } from 'react';
import { useIntl } from 'react-intl';
import { NetworkExportInfos, snackWithFallback, useSnackMessage } from '@gridsuite/commons-ui';
import { useDownloadResultCaseMutation } from '../../../shared/api/snapshot-refiner-api';
import { useDuplicateExistingCaseMutation } from '../../../shared/api/explore-api';
import type { ProcessToDownload } from '../model/process-to-download';

/**
 * Download case dialog state and submission: local download through snapshot-refiner,
 * or duplication of the result case in GridExplore.
 */
export function useDownloadCase() {
    const intl = useIntl();
    const { snackInfo, snackSuccess, snackError } = useSnackMessage();
    const [downloadResultCase] = useDownloadResultCaseMutation();
    const [duplicateExistingCase] = useDuplicateExistingCaseMutation();
    const [processToDownload, setProcessToDownload] = useState<ProcessToDownload | null>(null);

    const openDownloadDialog = useCallback((target: ProcessToDownload) => setProcessToDownload(target), []);
    const closeDownloadDialog = useCallback(() => setProcessToDownload(null), []);

    const onDownloadCase = useCallback(
        async (_params: Record<string, any>, exportInfos: NetworkExportInfos) => {
            if (!processToDownload) {
                return;
            }
            const { processUuid, resultCaseUuid } = processToDownload;
            const { fileName, parentDirectoryUuid, description } = exportInfos;

            closeDownloadDialog();

            const startDownload = () => {
                snackInfo({
                    messageTxt: intl.formatMessage({ id: 'downloadCase.message.started' }, { fileName }),
                });
            };

            if (exportInfos.exportToGridExplore) {
                if (!parentDirectoryUuid) {
                    snackWithFallback(
                        snackError,
                        new Error('A parent directory is required to download a case on GridExplore'),
                        { headerId: 'downloadCase.message.failed' }
                    );
                    return;
                }
                if (!resultCaseUuid) {
                    snackWithFallback(snackError, new Error(`No result case was found for process ${processUuid}`), {
                        headerId: 'downloadCase.message.failed',
                    });
                    return;
                }
                startDownload();
                await duplicateExistingCase({
                    sourceCaseUuid: resultCaseUuid,
                    caseName: fileName,
                    parentDirectoryUuid,
                    description: description ?? '',
                }).unwrap();
            } else {
                startDownload();
                await downloadResultCase({ processUuid, fileNameInput: fileName }).unwrap();
            }
            snackSuccess({
                messageTxt: intl.formatMessage({ id: 'downloadCase.message.succeeded' }, { fileName }),
                persist: true,
            });
        },
        [
            processToDownload,
            intl,
            closeDownloadDialog,
            downloadResultCase,
            duplicateExistingCase,
            snackError,
            snackInfo,
            snackSuccess,
        ]
    );

    return { processToDownload, openDownloadDialog, closeDownloadDialog, onDownloadCase };
}
