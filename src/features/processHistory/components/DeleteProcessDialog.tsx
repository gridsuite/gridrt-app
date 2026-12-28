/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { FormattedMessage } from 'react-intl';
import { DeleteDialog } from 'shared/ui/DeleteDialog';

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
        <DeleteDialog
            open={open}
            title={<FormattedMessage id="processHistory.deleteDialogTitle" values={{ count }} />}
            onClose={onClose}
            onConfirm={onConfirm}
            isDeleting={isDeleting}
        >
            <FormattedMessage id="processHistory.deleteDialogContent" values={{ count }} />
        </DeleteDialog>
    );
}
