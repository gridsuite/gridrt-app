/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { ReactNode, useId } from 'react';
import { FormattedMessage } from 'react-intl';

type DeleteDialogProps = {
    open: boolean;
    title: ReactNode;
    children: ReactNode;
    isDeleting: boolean;
    onClose: () => void;
    onConfirm: () => void;
};

export function DeleteDialog({ open, title, children, isDeleting, onClose, onConfirm }: Readonly<DeleteDialogProps>) {
    const titleId = useId();
    return (
        <Dialog open={open} onClose={isDeleting ? undefined : onClose} aria-labelledby={titleId}>
            <DialogTitle id={titleId}>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ color: 'text.primary' }}>{children}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={isDeleting}>
                    <FormattedMessage id="cancel" />
                </Button>
                <Button variant="contained" color="error" onClick={onConfirm} disabled={isDeleting}>
                    <FormattedMessage id="DeleteFromMenu" />
                </Button>
            </DialogActions>
        </Dialog>
    );
}
