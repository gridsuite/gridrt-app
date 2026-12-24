/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useSnackMessage } from '@gridsuite/commons-ui';
import { Add, Delete, Publish } from '@mui/icons-material';
import { Button, Stack, Tooltip } from '@mui/material';
import { skipToken } from '@reduxjs/toolkit/query';
import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import {
    useCreateWorkspaceMutation,
    useDeleteWorkspaceMutation,
    useGetActiveConfigurationQuery,
    usePromoteWorkspaceMutation,
    type Workspace,
} from 'shared/api/snapshot-refiner-api';
import { buttonStyles } from 'shared/style/button';
import { ConfirmationDialog } from 'shared/ui/ConfirmationDialog';
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog';

type WorkspaceDialog = 'create' | 'delete' | 'promote';

/**
 * The initialization of the workspace when the user has none, otherwise its deletion and promotion.
 * The request errors are notified by the RTK Query error middleware.
 */
export function WorkspaceActions({ workspace }: Readonly<{ workspace?: Workspace }>) {
    const { snackSuccess } = useSnackMessage();
    const [openedDialog, setOpenedDialog] = useState<WorkspaceDialog>();
    const [createWorkspace, { isLoading: isCreating }] = useCreateWorkspaceMutation();
    const [deleteWorkspace, { isLoading: isDeleting }] = useDeleteWorkspaceMutation();
    const [promoteWorkspace, { isLoading: isPromoting }] = usePromoteWorkspaceMutation();
    const { data: activeConfiguration } = useGetActiveConfigurationQuery(workspace ? undefined : skipToken);
    const isPending = isCreating || isDeleting || isPromoting;
    // the workspace can only be promoted while initialized from the active configuration, so only once
    const isOutdated =
        workspace !== undefined &&
        activeConfiguration !== undefined &&
        activeConfiguration.id !== workspace.configuration?.parentId;

    const closeDialog = () => setOpenedDialog(undefined);

    const handleCreate = async (name: string) => {
        try {
            // rejected by the server when the user already has a workspace, initialized from another tab for instance:
            // the workspace is then refreshed, which replaces the initialization by this workspace
            await createWorkspace({ workspaceCreation: { name } }).unwrap();
            snackSuccess({ messageId: 'workspace.created', messageValues: { name } });
            closeDialog();
        } catch {
            // the dialog is kept open to allow a new attempt
        }
    };

    const handleDelete = async (workspaceId?: string) => {
        if (!workspaceId) {
            return;
        }
        try {
            await deleteWorkspace({ workspaceId }).unwrap();
            snackSuccess({ messageId: 'workspace.deleted' });
        } catch {
            // nothing more to do than the notification of the error
        } finally {
            closeDialog();
        }
    };

    const handlePromote = async (workspaceId?: string) => {
        if (!workspaceId) {
            return;
        }
        try {
            await promoteWorkspace({ workspaceId }).unwrap();
            snackSuccess({ messageId: 'workspace.promoted' });
        } catch {
            // nothing more to do than the notification of the error
        } finally {
            closeDialog();
        }
    };

    if (!workspace) {
        return (
            <>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<Add />}
                        disabled={isCreating}
                        onClick={() => setOpenedDialog('create')}
                        sx={buttonStyles.defaultButton}
                    >
                        <FormattedMessage id="workspace.initialize" />
                    </Button>
                </Stack>
                <CreateWorkspaceDialog
                    open={openedDialog === 'create'}
                    isCreating={isCreating}
                    onClose={closeDialog}
                    onCreate={handleCreate}
                />
            </>
        );
    }

    const workspaceName = workspace.name ?? '';

    return (
        <>
            <Stack direction="row" spacing={2}>
                <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    disabled={isPending}
                    onClick={() => setOpenedDialog('delete')}
                    sx={buttonStyles.defaultButton}
                >
                    <FormattedMessage id="workspace.delete" />
                </Button>
                <Tooltip title={isOutdated ? <FormattedMessage id="workspace.promoteOutdated" /> : ''}>
                    {/* a disabled button does not fire the events showing its tooltip */}
                    <span>
                        <Button
                            variant="contained"
                            color="secondary"
                            startIcon={<Publish />}
                            disabled={isPending || isOutdated}
                            onClick={() => setOpenedDialog('promote')}
                            sx={buttonStyles.defaultButton}
                        >
                            <FormattedMessage id="workspace.promote" />
                        </Button>
                    </span>
                </Tooltip>
            </Stack>
            <ConfirmationDialog
                id="delete-workspace"
                open={openedDialog === 'delete'}
                title={<FormattedMessage id="workspace.deleteDialog.title" />}
                content={<FormattedMessage id="workspace.deleteDialog.content" values={{ name: workspaceName }} />}
                cancelLabel={<FormattedMessage id="workspace.cancel" />}
                confirmLabel={<FormattedMessage id="workspace.deleteDialog.confirm" />}
                confirmColor="error"
                isPending={isDeleting}
                onClose={closeDialog}
                onConfirm={() => handleDelete(workspace.id)}
            />
            <ConfirmationDialog
                id="promote-workspace"
                open={openedDialog === 'promote'}
                title={<FormattedMessage id="workspace.promoteDialog.title" />}
                content={<FormattedMessage id="workspace.promoteDialog.content" values={{ name: workspaceName }} />}
                cancelLabel={<FormattedMessage id="workspace.cancel" />}
                confirmLabel={<FormattedMessage id="workspace.promoteDialog.confirm" />}
                confirmColor="secondary"
                isPending={isPromoting}
                onClose={closeDialog}
                onConfirm={() => handlePromote(workspace.id)}
            />
        </>
    );
}
