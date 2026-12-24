/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { NetworkModificationMetadata } from '@gridsuite/commons-ui';
import { createContext } from 'react';

export type ModificationDeletionActions = {
    disabled: boolean;
    hasSelection: boolean;
    onDelete: (rows: NetworkModificationMetadata[]) => void;
};
export const ModificationDeletionContext = createContext<ModificationDeletionActions | null>(null);
