/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { type SubmitEvent, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    TextField,
} from '@mui/material';

// length of the column of the name in the database
export const WORKSPACE_NAME_MAX_LENGTH = 255;

type CreateWorkspaceDialogProps = {
    open: boolean;
    isCreating: boolean;
    onClose: () => void;
    onCreate: (name: string) => void;
};

export function CreateWorkspaceDialog({ open, isCreating, onClose, onCreate }: Readonly<CreateWorkspaceDialogProps>) {
    const intl = useIntl();
    const [name, setName] = useState('');
    const trimmedName = name.trim();

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (trimmedName) {
            onCreate(trimmedName);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={isCreating ? undefined : onClose}
            aria-labelledby="create-workspace-title"
            fullWidth
            maxWidth="xs"
            slotProps={{ transition: { onExited: () => setName('') } }}
        >
            <Box component="form" noValidate onSubmit={handleSubmit}>
                <DialogTitle id="create-workspace-title">
                    <FormattedMessage id="workspace.createDialog.title" />
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ color: 'text.primary', mb: 2 }}>
                        <FormattedMessage id="workspace.createDialog.content" />
                    </DialogContentText>
                    <TextField
                        autoFocus
                        required
                        fullWidth
                        label={intl.formatMessage({ id: 'workspace.name' })}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        disabled={isCreating}
                        slotProps={{ htmlInput: { maxLength: WORKSPACE_NAME_MAX_LENGTH } }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isCreating}>
                        <FormattedMessage id="workspace.cancel" />
                    </Button>
                    <Button type="submit" variant="contained" color="secondary" disabled={isCreating || !trimmedName}>
                        <FormattedMessage id="workspace.createDialog.confirm" />
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
