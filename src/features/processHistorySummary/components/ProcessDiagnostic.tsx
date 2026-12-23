/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState, type ReactNode } from 'react';
import { FormattedMessage, FormattedNumber } from 'react-intl';
import { DataAvailability, useGetProcessDiagnosticQuery } from '../../../shared/api/snapshot-refiner-api';
import type { ProcessDiagnostic as ProcessDiagnosticData } from '../../../shared/api/snapshot-refiner-api';
import { Loader } from '../../../shared/ui/Loader';

function DiagnosticSection({
    titleId,
    descriptionId,
    availability,
    items,
}: Readonly<{
    titleId: string;
    descriptionId: string;
    availability: DataAvailability;
    items: { key: string; content: ReactNode }[];
}>) {
    const renderContent = () => {
        if (availability !== DataAvailability.Available) {
            return (
                <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id="processDiagnostic.unavailable" />
                </Typography>
            );
        }
        if (items.length === 0) {
            return (
                <Typography variant="body2" color="text.secondary">
                    <FormattedMessage id="processDiagnostic.noElement" />
                </Typography>
            );
        }
        return items.map(({ key, content }) => <Typography key={key}>{content}</Typography>);
    };

    return (
        <Stack>
            <Typography sx={{ fontWeight: 700 }}>
                <FormattedMessage id={titleId} />
            </Typography>
            <Typography variant="body2" color="text.secondary">
                <FormattedMessage id={descriptionId} />
            </Typography>
            {renderContent()}
        </Stack>
    );
}

function DiagnosticContent({ diagnostic }: Readonly<{ diagnostic: ProcessDiagnosticData }>) {
    return (
        <>
            {diagnostic.estimationStepName && (
                <Typography variant="body2" color="text.secondary">
                    <FormattedMessage
                        id="processDiagnostic.estimationStep"
                        values={{ name: diagnostic.estimationStepName }}
                    />
                </Typography>
            )}
            <DiagnosticSection
                titleId="processDiagnostic.outOfBound.title"
                descriptionId="processDiagnostic.outOfBound.description"
                availability={diagnostic.estimationResultAvailability}
                items={diagnostic.largestOutOfBoundMeasurements.map((measurement, index) => ({
                    key: `${measurement.equipmentId}-${measurement.measurementType}-${index}`,
                    content: (
                        <FormattedMessage
                            id="processDiagnostic.outOfBound.item"
                            values={{
                                equipmentId: measurement.equipmentId,
                                measurementType: (
                                    <FormattedMessage
                                        id={`processDiagnostic.measurementType.${measurement.measurementType}`}
                                    />
                                ),
                                difference: (
                                    <FormattedNumber
                                        value={measurement.differenceValue}
                                        minimumFractionDigits={2}
                                        maximumFractionDigits={2}
                                    />
                                ),
                            }}
                        />
                    ),
                }))}
            />
            <DiagnosticSection
                titleId="processDiagnostic.recurrentBuses.title"
                descriptionId="processDiagnostic.recurrentBuses.description"
                availability={diagnostic.estimationReportAvailability}
                items={diagnostic.recurrentConvergenceBuses.map((bus) => ({
                    key: bus.busId,
                    content: (
                        <FormattedMessage
                            id="processDiagnostic.recurrentBuses.item"
                            values={{ busId: bus.busId, occurrences: bus.occurrences }}
                        />
                    ),
                }))}
            />
            <DiagnosticSection
                titleId="processDiagnostic.invalidatedMeasurements.title"
                descriptionId="processDiagnostic.invalidatedMeasurements.description"
                availability={diagnostic.estimationReportAvailability}
                items={diagnostic.invalidatedMeasurements.map((measurement) => ({
                    key: `${measurement.equipmentId}-${measurement.measurementType}`,
                    content: (
                        <FormattedMessage
                            id="processDiagnostic.invalidatedMeasurements.item"
                            values={{
                                equipmentId: measurement.equipmentId,
                                measurementType: (
                                    <FormattedMessage
                                        id={`processDiagnostic.measurementType.${measurement.measurementType}`}
                                    />
                                ),
                            }}
                        />
                    ),
                }))}
            />
        </>
    );
}

function ProcessDiagnosticPanel({ processUuid }: Readonly<{ processUuid: string }>) {
    const diagnosticQuery = useGetProcessDiagnosticQuery({ processUuid });
    const diagnostic = diagnosticQuery.currentData;

    const renderContent = () => {
        if (diagnosticQuery.isError) {
            return (
                <Alert
                    severity="warning"
                    action={
                        <Button color="inherit" size="small" onClick={() => diagnosticQuery.refetch()}>
                            <FormattedMessage id="processSummary.retry" />
                        </Button>
                    }
                >
                    <FormattedMessage id="processDiagnostic.loadingError" />
                </Alert>
            );
        }
        if (!diagnostic) {
            return <Loader />;
        }
        return <DiagnosticContent diagnostic={diagnostic} />;
    };

    return (
        <Stack spacing={2}>
            <Typography variant="h6" component="h2">
                <FormattedMessage id="processDiagnostic.symptoms.title" />
            </Typography>
            {renderContent()}
        </Stack>
    );
}

/**
 * Diagnostic help of a process: localized symptoms which may explain a global problem of the chain.
 * Loaded only once the user opens it.
 */
export default function ProcessDiagnostic({
    processUuid,
    disabled,
}: Readonly<{ processUuid: string; disabled: boolean }>) {
    const [open, setOpen] = useState(false);
    const isOpen = open && !disabled;

    return (
        <>
            <Box>
                <Button
                    variant="outlined"
                    startIcon={isOpen ? <ExpandLess /> : <ExpandMore />}
                    disabled={disabled}
                    aria-expanded={isOpen}
                    onClick={() => setOpen(!isOpen)}
                >
                    <FormattedMessage id={isOpen ? 'processDiagnostic.hide' : 'processDiagnostic.show'} />
                </Button>
            </Box>
            {isOpen && <ProcessDiagnosticPanel processUuid={processUuid} />}
        </>
    );
}
