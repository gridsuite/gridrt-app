/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { FormattedMessage } from 'react-intl';
import { ConfirmationDialog } from 'shared/ui/ConfirmationDialog';

type DeleteProcessDialogProps = {
    open: boolean;
    count: number;
    onClose: () => void;
    onConfirm: () => void;
    isDeleting: boolean;
};

export function DeleteProcessDialog({
    open,
    count,
    onClose,
    onConfirm,
    isDeleting,
}: Readonly<DeleteProcessDialogProps>) {
    return (
        <ConfirmationDialog
            id="delete-process"
            open={open}
            title={<FormattedMessage id="processHistory.deleteDialogTitle" values={{ count }} />}
            content={<FormattedMessage id="processHistory.deleteDialogContent" values={{ count }} />}
            cancelLabel={<FormattedMessage id="processHistory.cancelSelection" />}
            confirmLabel={<FormattedMessage id="processHistory.deleteSelected" />}
            confirmColor="error"
            isPending={isDeleting}
            onClose={onClose}
            onConfirm={onConfirm}
        />
    );
}
