/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import {
    DirectoryItemSelector,
    type DndColumn,
    DndColumnType,
    DndTable,
    ElementType,
    type TreeViewFinderNodeProps,
    useSnackMessage,
} from '@gridsuite/commons-ui';
import { ChevronLeft } from '@mui/icons-material';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    Radio,
    RadioGroup,
    Stack,
    Step,
    StepLabel,
    Stepper,
    TextField,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import { FormProvider, useController, useFieldArray, useForm, useFormContext, useWatch } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';
import {
    CompositeModificationAction,
    type CompositeModificationImport,
    type ModificationTargetStep,
    useImportCompositeModificationsMutation,
} from 'shared/api/snapshot-refiner-api';

type ImportForm = {
    composites: { sourceId: TreeViewFinderNodeProps['id']; originalName: string; name: string }[];
};

type ImportDialogProps = {
    workspaceId: string;
    targetStep: ModificationTargetStep;
    onClose: () => void;
};

const modificationTypes = [ElementType.MODIFICATION];

function CompositeNameCell({ index }: Readonly<{ index: number }>) {
    const intl = useIntl();
    const { control } = useFormContext<ImportForm>();
    const { field } = useController({ control, name: `composites.${index}.name` });
    const originalName = useWatch({ control, name: `composites.${index}.originalName` });
    return (
        <TextField
            {...field}
            required
            fullWidth
            size="small"
            label={intl.formatMessage({ id: 'importComposites.name' })}
            helperText={originalName}
            error={!field.value.trim()}
        />
    );
}

const splitColumns: DndColumn[] = [{ type: DndColumnType.TEXT, dataKey: 'originalName', editable: false }];
const insertColumns: DndColumn[] = [
    {
        type: DndColumnType.CUSTOM,
        dataKey: 'name',
        editable: true,
        component: (index) => <CompositeNameCell index={index} />,
    },
];

function CompositeTable({ insert, disabled }: Readonly<{ insert: boolean; disabled: boolean }>) {
    const rows = useFieldArray({ name: 'composites' });

    return (
        <Box sx={{ '& thead': { display: 'none' } }}>
            <DndTable
                name="composites"
                useFieldArrayOutput={rows}
                columnsDefinition={insert ? insertColumns : splitColumns}
                tableHeight={270}
                disabled={disabled}
                withAddRowsDialog={false}
                disableAddingRows
                disabledDeletion
                showMoveArrow={false}
            />
        </Box>
    );
}

export function ImportCompositeModificationsDialog({ workspaceId, targetStep, onClose }: Readonly<ImportDialogProps>) {
    const intl = useIntl();
    const { snackSuccess } = useSnackMessage();
    const [importComposites, { isLoading }] = useImportCompositeModificationsMutation();
    const [organizing, setOrganizing] = useState(false);
    const [action, setAction] = useState(CompositeModificationAction.Split);
    const insert = action === CompositeModificationAction.Insert;
    const form = useForm<ImportForm>({ defaultValues: { composites: [] }, disabled: isLoading });
    const composites = useWatch({ control: form.control, name: 'composites' });
    const canImport = composites.length > 0 && (!insert || composites.every(({ name }) => name.trim()));

    const handleSelection = (nodes: TreeViewFinderNodeProps[]) => {
        const selected = new Map(nodes.map((node) => [node.id, node]));
        const retained = composites.filter(({ sourceId }) => selected.delete(sourceId));
        const added = Array.from(selected.values(), ({ id, name }) => ({ sourceId: id, name, originalName: name }));
        form.setValue('composites', [...retained, ...added]);
    };

    const handleImport = async () => {
        if (!canImport || isLoading) {
            return;
        }
        const body: CompositeModificationImport[] = composites.map(({ sourceId: id, name }) =>
            insert ? { id, name: name.trim() } : { id }
        );
        const result = await importComposites({ workspaceId, targetStep, action, body });
        if (!result.error) {
            snackSuccess({ messageId: 'importComposites.success' });
            onClose();
        }
    };

    return (
        <Dialog open onClose={isLoading ? undefined : onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <FormattedMessage id="importComposites.title" />
            </DialogTitle>
            <DialogContent sx={{ height: 490 }}>
                <Stepper activeStep={organizing ? 1 : 0} alternativeLabel>
                    <Step>
                        <StepLabel>
                            <FormattedMessage id="importComposites.selection" />
                        </StepLabel>
                    </Step>
                    <Step>
                        <StepLabel>
                            <FormattedMessage id="importComposites.organization" />
                        </StepLabel>
                    </Step>
                </Stepper>
                <Divider sx={{ my: 2 }} />
                <Box hidden={organizing}>
                    <DirectoryItemSelector
                        open
                        inline
                        multiSelect
                        types={modificationTypes}
                        title={intl.formatMessage({ id: 'importComposites.selection' })}
                        onSelectionChange={handleSelection}
                        onClose={onClose}
                    />
                </Box>
                {organizing && (
                    <Stack spacing={2}>
                        <RadioGroup
                            row
                            value={action}
                            aria-label={intl.formatMessage({ id: 'importComposites.organization' })}
                        >
                            <FormControlLabel
                                value={CompositeModificationAction.Split}
                                control={<Radio />}
                                disabled={isLoading}
                                onChange={() => setAction(CompositeModificationAction.Split)}
                                label={<FormattedMessage id="importComposites.split" />}
                            />
                            <FormControlLabel
                                value={CompositeModificationAction.Insert}
                                control={<Radio />}
                                disabled={isLoading}
                                onChange={() => setAction(CompositeModificationAction.Insert)}
                                label={<FormattedMessage id="importComposites.insert" />}
                            />
                        </RadioGroup>
                        <Typography variant="body2">
                            <FormattedMessage id="importComposites.selected" />
                        </Typography>
                        <FormProvider {...form}>
                            <CompositeTable insert={insert} disabled={isLoading} />
                        </FormProvider>
                    </Stack>
                )}
            </DialogContent>
            <DialogActions>
                {organizing && (
                    <Button startIcon={<ChevronLeft />} disabled={isLoading} onClick={() => setOrganizing(false)}>
                        <FormattedMessage id="importComposites.previous" />
                    </Button>
                )}
                <Box sx={{ flexGrow: 1 }} />
                <Button disabled={isLoading} onClick={onClose}>
                    <FormattedMessage id="cancel" />
                </Button>
                {organizing ? (
                    <Button variant="contained" disabled={!canImport || isLoading} onClick={handleImport}>
                        <FormattedMessage id="validate" />
                    </Button>
                ) : (
                    <Button variant="contained" disabled={!composites.length} onClick={() => setOrganizing(true)}>
                        <FormattedMessage id="importComposites.next" />
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
