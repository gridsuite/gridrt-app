/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { NetworkModificationMetadata } from '@gridsuite/commons-ui';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { IconButton, Tooltip } from '@mui/material';
import { useContext } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ModificationDeletionContext } from './modification-deletion-context';

export function DeleteModificationCell({ row }: Readonly<{ row: { original: NetworkModificationMetadata } }>) {
    const actions = useContext(ModificationDeletionContext);
    const intl = useIntl();
    if (actions?.hasSelection) {
        return null;
    }

    return (
        <Tooltip title={<FormattedMessage id="ModificationConfigDeleteModification" />}>
            <span>
                <IconButton
                    size="small"
                    sx={{ opacity: 0, 'tr:hover &, &:focus-visible': { opacity: 1 } }}
                    disabled={!actions || actions.disabled}
                    aria-label={intl.formatMessage({ id: 'ModificationConfigDeleteModification' })}
                    onClick={(event) => {
                        event.stopPropagation();
                        actions?.onDelete([row.original]);
                    }}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            </span>
        </Tooltip>
    );
}
