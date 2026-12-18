/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { InputAdornment, Stack, TextField } from '@mui/material';
import { FolderOpen as FolderOpenIcon } from '@mui/icons-material';
import { DirectoryItemSelector, ElementType, type TreeViewFinderNodeProps } from '@gridsuite/commons-ui';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import type { SelectedCase } from '../hooks/use-run-process';

export type CaseSelectorFieldProps = {
    selectedCase: SelectedCase | null;
    disabled?: boolean;
    onChange: (selectedCase: SelectedCase | null) => void;
};

export function CaseSelectorField({ selectedCase, disabled, onChange }: Readonly<CaseSelectorFieldProps>) {
    const intl = useIntl();
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);

    const handleClick = () => {
        if (!disabled) {
            setIsSelectorOpen(true);
        }
    };

    const handleClose = (nodes: TreeViewFinderNodeProps[]) => {
        setIsSelectorOpen(false);
        // an empty selection means the selector was cancelled: keep the previous case
        if (nodes.length > 0) {
            onChange({ id: nodes[0].id, name: nodes[0].name });
        }
    };

    const selectLabel = intl.formatMessage({ id: 'runProcess.selectCase' });

    return (
        <Stack spacing={1} sx={{ width: '100%', minWidth: 200, flexDirection: 'column', alignItems: 'flex-start' }}>
            {/* placeholder (not label) when empty: an adorned label is always shrunk by MUI, which clips it */}
            <TextField
                fullWidth
                variant="outlined"
                size="small"
                label={selectedCase ? selectLabel : undefined}
                placeholder={selectedCase ? undefined : selectLabel}
                value={selectedCase?.name ?? ''}
                disabled={disabled}
                onClick={handleClick}
                slotProps={{
                    input: {
                        readOnly: true,
                        startAdornment: (
                            <InputAdornment position="start">
                                <FolderOpenIcon sx={{ color: 'text.secondary' }} />
                            </InputAdornment>
                        ),
                        sx: { cursor: disabled ? 'default' : 'pointer' },
                    },
                }}
            />
            <DirectoryItemSelector
                open={isSelectorOpen}
                onClose={handleClose}
                types={[ElementType.CASE]}
                multiSelect={false}
                title={selectLabel}
                selected={selectedCase ? [selectedCase.id] : undefined}
            />
        </Stack>
    );
}
