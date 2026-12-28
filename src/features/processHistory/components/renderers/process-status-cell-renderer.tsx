/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Done, Autorenew, ErrorOutlineOutlined, Schedule } from '@mui/icons-material';
import { Box, Chip, Icon, Stack, useTheme } from '@mui/material';
import { purple } from '@mui/material/colors';
import { useIntl } from 'react-intl';
import { ReactNode } from 'react';
import { ProcessType, Status } from '../../../../shared/api/snapshot-refiner-api';
import type { ProcessExecutionInfo } from '../../model/process-execution-info';

export type ProcessStatusCellRendererProps = { value: Status; data?: ProcessExecutionInfo };

export function ProcessStatusCellRenderer({ value, data }: Readonly<ProcessStatusCellRendererProps>) {
    const intl = useIntl();
    const theme = useTheme();
    const isAutoProcess = data?.processType === ProcessType.Auto;

    let colorVal: string = '';
    let iconVal: ReactNode = <Icon />;

    switch (value) {
        case Status.Failed:
            colorVal = theme.palette.mode === 'light' ? theme.palette.error.main : theme.palette.error.light;
            iconVal = <ErrorOutlineOutlined />;
            break;
        case Status.Scheduled:
            colorVal = theme.palette.text.secondary;
            iconVal = <Schedule />;
            break;
        case Status.Running:
            if (isAutoProcess) {
                colorVal = theme.palette.primary.main;
            } else {
                colorVal = theme.palette.mode === 'light' ? purple.A700 : purple.A100;
            }
            iconVal = <Autorenew />;
            break;
        default:
    }

    if (value !== Status.Completed) {
        return (
            <Box sx={{ display: 'inline-flex', verticalAlign: 'middle' }}>
                <Chip
                    icon={iconVal}
                    label={intl.formatMessage({
                        id: value,
                    })}
                    size="small"
                    variant="outlined"
                    sx={{
                        color: colorVal,
                        borderColor: 'currentColor',
                        '& .MuiChip-icon': {
                            color: 'inherit',
                            marginRight: '1px',
                        },
                    }}
                />
            </Box>
        );
    }
    return (
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Done sx={{ color: 'success.main' }} fontSize="small" />
            <span>
                {intl.formatMessage({
                    id: value,
                })}
            </span>
        </Stack>
    );
}
