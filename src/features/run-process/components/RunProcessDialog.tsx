/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import { CheckCircle as CheckCircleIcon, Close as CloseIcon } from '@mui/icons-material';
import { useIntl } from 'react-intl';
import { CaseSelectorField } from './CaseSelectorField';
import { useRunProcess } from '../hooks/use-run-process';
import { ProcessType } from '../../../shared/api/snapshot-refiner-api';

export type RunProcessDialogProps = {
    open: boolean;
    onClose: () => void;
    processType: ProcessType;
};

const FORM_POPUP_WIDTH_SX = {
    '& .MuiDialog-paper': {
        width: '95%',
        '@media (min-width:768px)': {
            width: '50%',
        },
    },
};

const ACTION_BUTTON_SX = { typography: 'subtitle2' } as const;

function DialogCloseIconButton({ onClick }: Readonly<{ onClick: () => void }>) {
    const intl = useIntl();

    return (
        <IconButton onClick={onClick} size="small" aria-label={intl.formatMessage({ id: 'close' })}>
            <CloseIcon fontSize="small" sx={{ color: 'text.primary' }} />
        </IconButton>
    );
}

export function RunProcessDialog({ open, onClose, processType }: Readonly<RunProcessDialogProps>) {
    const intl = useIntl();
    const { selectedCase, canRun, run, reset, result, selectCase } = useRunProcess(processType);
    const color = processType === ProcessType.Auto ? 'primary' : 'secondary';

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={result.isSuccess ? 'xs' : false}
            fullWidth={result.isSuccess}
            sx={result.isSuccess ? undefined : FORM_POPUP_WIDTH_SX}
            slotProps={{ transition: { onExited: reset } }}
        >
            {result.isSuccess ? (
                <>
                    {/* pr: 16px (not the default 24px) offsets the close icon button's own internal
                        padding, so it lines up visually with the 24px on the other side. */}
                    <DialogTitle sx={{ display: 'flex', justifyContent: 'flex-end', pr: '16px' }}>
                        <DialogCloseIconButton onClick={onClose} />
                    </DialogTitle>
                    <DialogContent sx={{ pt: 0 }}>
                        <Stack spacing={2} sx={{ alignItems: 'center', pb: 3 }}>
                            <CheckCircleIcon color={color} sx={{ fontSize: 48 }} />
                            <Typography variant="h6" sx={{ color: 'text.primary' }}>
                                {intl.formatMessage({ id: 'runProcess.successTitle' })}
                            </Typography>
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose} color={color} sx={ACTION_BUTTON_SX}>
                            {intl.formatMessage({ id: 'close' })}
                        </Button>
                    </DialogActions>
                </>
            ) : (
                <>
                    <DialogTitle
                        variant="h5"
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: '16px' }}
                    >
                        {intl.formatMessage({ id: 'runProcess.dialogTitle' })}
                        <DialogCloseIconButton onClick={onClose} />
                    </DialogTitle>
                    {/* overflow: visible avoids clipping the field's floating label; the doubled selector
                        overrides MUI's own `.MuiDialogTitle-root + &` padding-top: 0 rule. */}
                    <DialogContent sx={{ overflow: 'visible', '&.MuiDialogContent-root': { pt: '20px' } }}>
                        <CaseSelectorField
                            selectedCase={selectedCase}
                            disabled={result.isLoading}
                            onChange={selectCase}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={onClose} disabled={result.isLoading} color={color} sx={ACTION_BUTTON_SX}>
                            {intl.formatMessage({ id: 'runProcess.cancel' })}
                        </Button>
                        <Button
                            onClick={run}
                            variant="contained"
                            color={color}
                            disabled={!canRun || result.isLoading}
                            sx={ACTION_BUTTON_SX}
                        >
                            {intl.formatMessage({
                                id: result.isLoading ? 'runProcess.launching' : 'runProcess.launch',
                            })}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
}
