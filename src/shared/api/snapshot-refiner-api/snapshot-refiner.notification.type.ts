/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { ProcessType } from './snapshot-refiner.generated';

export enum NotificationType {
    EXECUTION_CREATED = 'EXECUTION_CREATED',
    EXECUTION_UPDATED = 'EXECUTION_UPDATED',
    EXECUTION_DELETED = 'EXECUTION_DELETED',
    EXECUTION_FAILED = 'EXECUTION_FAILED',
    CONFIGURATION_MODIFICATIONS_CHANGED = 'CONFIGURATION_MODIFICATIONS_CHANGED',
}

// EventData

export type SnapshotRefinerExecutionEventData = {
    headers: {
        updateType: NotificationType;
        executionId: string;
        userId: string;
        processType: ProcessType;
        error?: string;
    };
};

// Predicates

const PROCESS_EXECUTION_UPDATE_TYPES = [
    NotificationType.EXECUTION_CREATED,
    NotificationType.EXECUTION_UPDATED,
    NotificationType.EXECUTION_DELETED,
    NotificationType.EXECUTION_FAILED,
] as const satisfies readonly NotificationType[];

export function isProcessExecutionUpdateNotification(notif: any): notif is SnapshotRefinerExecutionEventData {
    return PROCESS_EXECUTION_UPDATE_TYPES.includes(notif?.headers?.updateType);
}

export function isConfigurationModificationsChangedNotification(notif: any): boolean {
    return notif?.headers?.updateType === NotificationType.CONFIGURATION_MODIFICATIONS_CHANGED;
}
