/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    BASE_MODIFICATION_TABLE_COLUMNS,
    getEditableModificationDialogs,
    ModificationDialog,
    NameCellRenderer,
    NameHeaderRenderer,
    NetworkModificationMetadata,
    NetworkModificationsTable,
} from '@gridsuite/commons-ui';
import { Box, Button, Stack } from '@mui/material';
import { useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

const columnsDefinition = [
    {
        id: BASE_MODIFICATION_TABLE_COLUMNS.NAME.id,
        header: NameHeaderRenderer,
        cell: NameCellRenderer,
        minSize: 160,
    },
];

export default function ModificationsConfigurationContent({
    modifications,
    isFetching,
}: Readonly<{
    modifications: NetworkModificationMetadata[];
    isFetching: boolean;
}>) {
    const intl = useIntl();
    const [selectedModification, setSelectedModification] = useState<NetworkModificationMetadata>();
    const editableModificationDialogs = useMemo(() => getEditableModificationDialogs(intl), [intl]);

    const editModification = useCallback(async (modification: NetworkModificationMetadata) => {
        setSelectedModification(modification);
    }, []);

    const handleModificationDialogClose = useCallback(() => {
        setSelectedModification(undefined);
    }, []);

    const reFetchModifications = useCallback(() => {}, []);

    return (
        <>
            <Stack sx={{ flex: 1, minWidth: 0, minHeight: 0, px: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', py: 2 }}>
                    <Button variant="contained">
                        <FormattedMessage id="ModificationConfigAddModification" />
                    </Button>
                </Box>
                <NetworkModificationsTable
                    columns={columnsDefinition}
                    handleCellClick={editModification}
                    modifications={modifications}
                    isFetchingModifications={isFetching}
                    onRowDragStart={() => undefined}
                    onRowDragEnd={() => undefined}
                    onSelectedRowsChange={() => undefined}
                    isRowDragDisabled
                    highlightedModificationUuid={null}
                    studyUuid={null}
                    isImpactedByNotification={() => false}
                    pendingState={false}
                    modificationToEditLabel={null}
                />
            </Stack>
            {selectedModification && (
                <ModificationDialog
                    open={!!selectedModification}
                    onClose={handleModificationDialogClose}
                    onUpdated={reFetchModifications}
                    modificationUuid={selectedModification.uuid}
                    // We can force to not undefined because if there is a selectedModification it means it is editable
                    // and then a configuration will be associated
                    {...editableModificationDialogs.get(selectedModification.type)!}
                />
            )}
        </>
    );
}
