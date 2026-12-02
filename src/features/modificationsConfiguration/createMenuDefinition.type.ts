/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ModificationType } from '@gridsuite/commons-ui';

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
                    {
                        id: ModificationType.VOLTAGE_LEVEL_MODIFICATION,
                        label: 'ModifyCharacteristics',
                    },
                    {
                        id: ModificationType.CREATE_VOLTAGE_LEVEL_SECTION,
                        label: 'CreateVoltageLevelSection',
                    },
                    {
                        id: ModificationType.CREATE_VOLTAGE_LEVEL_TOPOLOGY,
                        label: 'CreateVoltageLevelTopology',
                    },
                    {
                        id: ModificationType.CREATE_COUPLING_DEVICE,
                        label: 'CREATE_COUPLING_DEVICE',
                    },
                    {
                        id: ModificationType.VOLTAGE_LEVEL_TOPOLOGY_MODIFICATION,
                        label: 'VOLTAGE_LEVEL_TOPOLOGY',
                    },
                    {
                        id: ModificationType.MOVE_VOLTAGE_LEVEL_FEEDER_BAYS,
                        label: 'MOVE_VOLTAGE_LEVEL_FEEDER_BAYS',
                    },
                ],
            },
        ],
    },
    {
        id: 'BranchModifications',
        items: [
            {
                id: 'LINE',
                label: 'LINE',
                subItems: [
                    {
                        id: ModificationType.LINE_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.LINE_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'ATTACHING_LINES',
                label: 'AttachingLines',
                subItems: [
                    {
                        id: ModificationType.LINE_ATTACH_TO_VOLTAGE_LEVEL,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.LINES_ATTACH_TO_SPLIT_LINES,
                        label: 'LinesAttachToSplitLines',
                    },
                    {
                        id: ModificationType.DELETE_ATTACHING_LINE,
                        label: 'DeleteContingencyList',
                    },
                ],
            },
            {
                id: 'SPLITTING_LINES',
                label: 'SplittingLines',
                subItems: [
                    {
                        id: ModificationType.LINE_SPLIT_WITH_VOLTAGE_LEVEL,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.LINES_ATTACH_TO_SPLIT_LINES,
                        label: 'LinesAttachToSplitLines',
                    },
                    {
                        id: ModificationType.DELETE_VOLTAGE_LEVEL_ON_LINE,
                        label: 'DeleteContingencyList',
                    },
                ],
            },
            {
                id: 'TWO_WINDINGS_TRANSFORMER',
                label: 'TWO_WINDINGS_TRANSFORMER',
                subItems: [
                    {
                        id: ModificationType.TWO_WINDINGS_TRANSFORMER_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.TWO_WINDINGS_TRANSFORMER_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'VSC',
                label: 'VSC',
                subItems: [
                    {
                        id: ModificationType.VSC_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.VSC_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'LCC',
                label: 'LCC',
                subItems: [
                    {
                        id: ModificationType.LCC_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.LCC_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
        ],
    },
    {
        id: 'InjectionsModifications',
        items: [
            {
                id: 'GENERATOR',
                label: 'GENERATOR',
                subItems: [
                    {
                        id: ModificationType.GENERATOR_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.GENERATOR_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'BATTERY',
                label: 'BATTERY',
                subItems: [
                    {
                        id: ModificationType.BATTERY_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.BATTERY_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'LOAD',
                label: 'LOAD',
                subItems: [
                    {
                        id: ModificationType.LOAD_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.LOAD_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'SHUNT_COMPENSATOR',
                label: 'SHUNT_COMPENSATOR',
                subItems: [
                    {
                        id: ModificationType.SHUNT_COMPENSATOR_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.SHUNT_COMPENSATOR_MODIFICATION,
                        label: 'menu.modify',
                    },
                ],
            },
            {
                id: 'STATIC_VAR_COMPENSATOR',
                label: 'STATIC_VAR_COMPENSATOR',
                subItems: [
                    {
                        id: ModificationType.STATIC_VAR_COMPENSATOR_CREATION,
                        label: 'menu.create',
                    },
                    {
                        id: ModificationType.STATIC_VAR_COMPENSATOR_CREATION,
                        label: 'menu.modify',
                    },
                ],
            },
        ],
    },
    {
        id: 'GenerationLoad',
        items: [
            {
                id: 'GENERATION_AND_LOAD',
                label: 'GenerationAndLoad',
                subItems: [
                    {
                        id: ModificationType.GENERATOR_SCALING,
                        label: 'GeneratorScaling',
                    },
                    {
                        id: ModificationType.LOAD_SCALING,
                        label: 'LoadScaling',
                    },
                    {
                        id: ModificationType.GENERATION_DISPATCH,
                        label: 'GenerationDispatch',
                    },
                    {
                        id: ModificationType.BALANCES_ADJUSTMENT,
                        label: 'BalancesAdjustment',
                    },
                ],
            },
            {
                id: 'VOLTAGE_INIT_MODIFICATION',
                label: 'VoltageInitModification',
                hide: true,
            },
        ],
    },
    {
        id: 'MultipleModifications',
        items: [
            {
                id: 'MULTIPLE',
                label: 'MultipleEquipment',
                subItems: [
                    {
                        id: ModificationType.TABULAR_CREATION,
                        label: 'menu.createByTable',
                    },
                    {
                        id: ModificationType.TABULAR_MODIFICATION,
                        label: 'BY_TABLE',
                    },
                    {
                        id: ModificationType.MODIFICATION_BY_ASSIGNMENT,
                        label: 'BY_FILTER',
                    },
                    {
                        id: ModificationType.BY_FORMULA_MODIFICATION,
                        label: 'BY_FORMULA',
                    },
                    {
                        id: ModificationType.LIMIT_SETS_TABULAR_MODIFICATION,
                        label: 'TabularLimitSets',
                    },
                    {
                        id: ModificationType.BY_FILTER_DELETION,
                        label: 'menu.deleteByFilter',
                    },
                    {
                        id: ModificationType.BY_FILTER_DELETION,
                        label: 'NetworkReduction',
                    },
                ],
            },
        ],
    },
    {
        id: 'EquipmentDeletion',
        items: [
            {
                id: ModificationType.EQUIPMENT_DELETION,
                label: 'menu.delete',
            },
        ],
    },
];
