/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { List, ListItemButton, ListItemText } from '@mui/material';
import { FormattedMessage } from 'react-intl';
import type { ModificationTargetStep } from 'shared/api/snapshot-refiner-api';

export type ModificationConfigurationItem = Readonly<{
    id: ModificationTargetStep;
    title: string;
    subTitle: string;
}>;

export default function ModificationsConfigurationSidebar({
    configurations,
    selectedTargetStep,
    onSelectConfiguration,
}: Readonly<{
    configurations: readonly ModificationConfigurationItem[];
    selectedTargetStep: ModificationTargetStep;
    onSelectConfiguration: (targetStep: ModificationTargetStep) => void;
}>) {
    return (
        <List disablePadding sx={{ width: '20%', borderRight: 1, borderColor: 'divider' }}>
            {configurations.map(({ id, title, subTitle }) => (
                <ListItemButton
                    key={id}
                    selected={selectedTargetStep === id}
                    onClick={() => onSelectConfiguration(id)}
                    sx={{ px: 3, py: 2 }}
                >
                    <ListItemText
                        primary={<FormattedMessage id={title} />}
                        secondary={<FormattedMessage id={subTitle} />}
                        slotProps={{
                            primary: { color: 'text.primary', variant: 'body1' },
                            secondary: { color: 'text.secondary', variant: 'body2' },
                        }}
                    />
                </ListItemButton>
            ))}
        </List>
    );
}
