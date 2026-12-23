/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { ReactNode } from 'react';
import {
    Button,
    type ButtonProps,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from '@mui/material';

type ConfirmationDialogProps = {
    /** prefix of the id of the title, which labels the dialog */
    id: string;
    open: boolean;
    title: ReactNode;
    content: ReactNode;
    cancelLabel: ReactNode;
    confirmLabel: ReactNode;
    confirmColor: ButtonProps['color'];
    /** while the confirmed action is pending, the dialog can not be closed nor confirmed again */
    isPending: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

export function ConfirmationDialog({
    id,
    open,
    title,
    content,
    cancelLabel,
    confirmLabel,
    confirmColor,
    isPending,
    onClose,
    onConfirm,
}: Readonly<ConfirmationDialogProps>) {
    const titleId = `${id}-title`;

    return (
        <Dialog open={open} onClose={isPending ? undefined : onClose} aria-labelledby={titleId}>
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ color: 'text.primary' }}>{content}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={isPending}>
                    {cancelLabel}
                </Button>
                <Button variant="contained" color={confirmColor} disabled={isPending} onClick={onConfirm}>
                    {confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
