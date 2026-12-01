/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { EquipmentType, ModificationType } from '@gridsuite/commons-ui';

export const createMenuDefinitionType = [
    {
        id: 'SubstationVoltageLevelModifications',
        items: [
            {
                id: 'SUBSTATION',
                label: 'SUBSTATION',
                subItems: [
                    {
                        id: ModificationType.SUBSTATION_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.SUBSTATION_MODIFICATION,
                        label: 'menu.modify',
                    },
                    {
                        id: ModificationType.EQUIPMENT_DELETION,
                        equipmentType: EquipmentType.SUBSTATION,
                        label: 'menu.delete',
                    },
                ],
            },
            {
                id: 'VOLTAGE_LEVEL',
                label: 'VOLTAGE_LEVEL',
                subItems: [
                    {
                        id: ModificationType.VOLTAGE_LEVEL_CREATION,
                        label: 'menu.create',
                    },
                ],
            },
        ],
    },
];
