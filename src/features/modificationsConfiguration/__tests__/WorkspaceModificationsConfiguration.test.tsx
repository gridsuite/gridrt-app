/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { IntlProvider } from 'react-intl';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConfigurationStatus, ConfigurationType, type Workspace } from 'shared/api/snapshot-refiner-api';
import messagesEn from 'shared/translations/en/common.json';
import { createTestContext } from 'test-utils/create-test-context';
import { server } from 'test-utils/msw/server';
import { WORKSPACE_NAME_MAX_LENGTH } from '../components/CreateWorkspaceDialog';
import WorkspaceModificationsConfiguration from '../WorkspaceModificationsConfiguration';
import type ModificationsConfiguration from '../ModificationsConfiguration';

const { snackSuccess } = vi.hoisted(() => ({ snackSuccess: vi.fn() }));

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    useSnackMessage: () => ({ snackSuccess }),
}));

vi.mock('../ModificationsConfiguration', () => ({
    default: ({ source }: ComponentProps<typeof ModificationsConfiguration>) => (
        <div>{source.type === 'workspace' ? `modifications of ${source.workspaceId}` : `steps of ${source.type}`}</div>
    ),
}));

const WORKSPACES_URL = '*/snapshot-refiner/v1/workspaces';
const ACTIVE_CONFIGURATION_URL = '*/snapshot-refiner/v1/configuration';
const INITIALIZE = 'Initialize the draft from the active configuration';

function aWorkspace(id: string, name: string): Workspace {
    return {
        id,
        name,
        ownerUserId: 'user1',
        createdAt: '2026-12-21T10:00:00Z',
        configuration: {
            id: `${id}-configuration`,
            type: ConfigurationType.Workspace,
            status: undefined,
            parentId: 'nominal',
            workspaceId: id,
            createdAt: '2026-12-21T10:00:00Z',
        },
    };
}

const draft = aWorkspace('workspace-1', 'draft');

/**
 * Serves the workspace of the user, no content when null, which can be changed by the returned setter
 */
function serveWorkspace(initialWorkspace: Workspace | null) {
    let workspace = initialWorkspace;
    server.use(
        http.get(WORKSPACES_URL, () =>
            workspace ? HttpResponse.json(workspace) : new HttpResponse(null, { status: 204 })
        )
    );
    return (newWorkspace: Workspace | null) => {
        workspace = newWorkspace;
    };
}

/**
 * Serves the active NOMINAL configuration, by default the one the workspaces are initialized from
 */
function serveActiveConfiguration(id = 'nominal') {
    server.use(
        http.get(ACTIVE_CONFIGURATION_URL, () =>
            HttpResponse.json({ id, type: ConfigurationType.Nominal, status: ConfigurationStatus.Active })
        )
    );
}

function problem(status: number, detail: string) {
    return HttpResponse.json({ status, detail }, { status });
}

function renderWorkspace() {
    const { wrapper: StoreWrapper } = createTestContext();
    return render(
        <IntlProvider locale="en" messages={messagesEn}>
            <StoreWrapper>
                <WorkspaceModificationsConfiguration />
            </StoreWrapper>
        </IntlProvider>
    );
}

describe('WorkspaceModificationsConfiguration', () => {
    beforeEach(() => {
        snackSuccess.mockClear();
        serveActiveConfiguration();
    });

    describe('without workspace', () => {
        it('only proposes to initialize the draft, showing the steps without modification', async () => {
            serveWorkspace(null);
            renderWorkspace();

            expect(await screen.findByRole('button', { name: INITIALIZE })).toBeInTheDocument();
            expect(screen.getByText('steps of none')).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Delete the draft' })).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Propose the update' })).not.toBeInTheDocument();
            expect(screen.queryByText(/modifications of/)).not.toBeInTheDocument();
        });

        it('initializes the draft with the given name, then shows its modifications', async () => {
            const user = userEvent.setup();
            const setWorkspace = serveWorkspace(null);
            let receivedBody: unknown;
            let creations = 0;
            let respond!: () => void;
            server.use(
                http.post(WORKSPACES_URL, async ({ request }) => {
                    creations += 1;
                    receivedBody = await request.json();
                    await new Promise<void>((resolve) => {
                        respond = resolve;
                    });
                    setWorkspace(draft);
                    return HttpResponse.json(draft);
                })
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: INITIALIZE }));
            const dialog = screen.getByRole('dialog', { name: 'Initialize the draft' });
            const confirm = within(dialog).getByRole('button', { name: 'Initialize' });
            expect(confirm).toBeDisabled();

            await user.type(within(dialog).getByRole('textbox', { name: /Name/ }), '   ');
            expect(confirm).toBeDisabled();

            await user.type(within(dialog).getByRole('textbox', { name: /Name/ }), 'draft ');
            await user.click(confirm);

            await waitFor(() => expect(creations).toBe(1));
            expect(confirm).toBeDisabled();
            expect(screen.getByRole('button', { name: INITIALIZE, hidden: true })).toBeDisabled();
            respond();

            expect(await screen.findByText('modifications of workspace-1')).toBeInTheDocument();
            expect(creations).toBe(1);
            expect(receivedBody).toEqual({ name: 'draft' });
            expect(snackSuccess).toHaveBeenCalledWith({
                messageId: 'workspace.created',
                messageValues: { name: 'draft' },
            });
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(screen.getByRole('button', { name: 'Delete the draft' })).toBeInTheDocument();
        });

        it('shows the draft when its initialization is rejected as already initialized meanwhile', async () => {
            const user = userEvent.setup();
            const setWorkspace = serveWorkspace(null);
            let creations = 0;
            server.use(
                http.post(WORKSPACES_URL, () => {
                    creations += 1;
                    return problem(409, 'The user already has a workspace');
                })
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: INITIALIZE }));
            const dialog = screen.getByRole('dialog', { name: 'Initialize the draft' });
            await user.type(within(dialog).getByRole('textbox', { name: /Name/ }), 'draft');
            // initialized from another tab for instance
            setWorkspace(draft);
            await user.click(within(dialog).getByRole('button', { name: 'Initialize' }));

            expect(await screen.findByText('modifications of workspace-1')).toBeInTheDocument();
            expect(creations).toBe(1);
            expect(snackSuccess).not.toHaveBeenCalled();
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(screen.getByRole('button', { name: 'Delete the draft' })).toBeInTheDocument();
        });

        it('limits the length of the name to the one stored', async () => {
            const user = userEvent.setup();
            serveWorkspace(null);
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: INITIALIZE }));
            const name = within(screen.getByRole('dialog', { name: 'Initialize the draft' })).getByRole('textbox', {
                name: /Name/,
            });
            await user.click(name);
            await user.paste('a'.repeat(WORKSPACE_NAME_MAX_LENGTH + 10));

            expect(name).toHaveValue('a'.repeat(WORKSPACE_NAME_MAX_LENGTH));
        });

        it('keeps the dialog open when the initialization fails', async () => {
            const user = userEvent.setup();
            serveWorkspace(null);
            server.use(
                http.post(WORKSPACES_URL, () =>
                    problem(404, 'No active NOMINAL configuration to create the workspace from')
                )
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: INITIALIZE }));
            const dialog = screen.getByRole('dialog', { name: 'Initialize the draft' });
            await user.type(within(dialog).getByRole('textbox', { name: /Name/ }), 'draft');
            await user.click(within(dialog).getByRole('button', { name: 'Initialize' }));

            await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Initialize' })).toBeEnabled());
            expect(screen.getByRole('dialog', { name: 'Initialize the draft' })).toBeInTheDocument();
            expect(snackSuccess).not.toHaveBeenCalled();
            expect(screen.queryByText(/modifications of/)).not.toBeInTheDocument();
        });

        it('cancels the initialization', async () => {
            const user = userEvent.setup();
            serveWorkspace(null);
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: INITIALIZE }));
            await user.click(screen.getByRole('button', { name: 'Cancel' }));

            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        });
    });

    describe('with a workspace', () => {
        it('shows the modifications of the workspace and its actions', async () => {
            serveWorkspace(draft);
            renderWorkspace();

            expect(await screen.findByText('modifications of workspace-1')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Delete the draft' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Propose the update' })).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: INITIALIZE })).not.toBeInTheDocument();
        });

        it('deletes the draft after confirmation', async () => {
            const user = userEvent.setup();
            const setWorkspace = serveWorkspace(draft);
            let deletedPath: string | undefined;
            server.use(
                http.delete(`${WORKSPACES_URL}/:workspaceId`, ({ request }) => {
                    deletedPath = new URL(request.url).pathname;
                    setWorkspace(null);
                    return new HttpResponse(null, { status: 200 });
                })
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: 'Delete the draft' }));
            const dialog = screen.getByRole('dialog', { name: 'Delete the draft' });
            expect(dialog).toHaveTextContent('The draft draft and its modifications will be deleted permanently.');
            await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

            expect(await screen.findByRole('button', { name: INITIALIZE })).toBeInTheDocument();
            expect(deletedPath).toMatch(/\/v1\/workspaces\/workspace-1$/);
            expect(snackSuccess).toHaveBeenCalledWith({ messageId: 'workspace.deleted' });
            expect(screen.queryByText(/modifications of/)).not.toBeInTheDocument();
            expect(screen.getByText('steps of none')).toBeInTheDocument();
        });

        it('keeps the draft when its deletion is forbidden', async () => {
            const user = userEvent.setup();
            serveWorkspace(draft);
            server.use(
                http.delete(`${WORKSPACES_URL}/:workspaceId`, () =>
                    problem(409, 'The workspace can not be deleted: another configuration depends on its configuration')
                )
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: 'Delete the draft' }));
            await user.click(
                within(screen.getByRole('dialog', { name: 'Delete the draft' })).getByRole('button', { name: 'Delete' })
            );

            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(snackSuccess).not.toHaveBeenCalled();
            expect(screen.getByText('modifications of workspace-1')).toBeInTheDocument();
        });

        it('proposes the update after confirmation, keeping the draft', async () => {
            const user = userEvent.setup();
            serveWorkspace(draft);
            let promotedPath: string | undefined;
            server.use(
                http.post(`${WORKSPACES_URL}/:workspaceId/promotion`, ({ request }) => {
                    promotedPath = new URL(request.url).pathname;
                    return HttpResponse.json({
                        ...draft.configuration,
                        id: 'promoted',
                        type: ConfigurationType.Nominal,
                        status: ConfigurationStatus.Active,
                    });
                })
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: 'Propose the update' }));
            const dialog = screen.getByRole('dialog', { name: 'Propose the update' });
            await user.click(within(dialog).getByRole('button', { name: 'Propose' }));

            await waitFor(() => expect(snackSuccess).toHaveBeenCalledWith({ messageId: 'workspace.promoted' }));
            expect(promotedPath).toMatch(/\/v1\/workspaces\/workspace-1\/promotion$/);
            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(screen.getByText('modifications of workspace-1')).toBeInTheDocument();
            // already promoted, so only once
            expect(screen.getByRole('button', { name: 'Propose the update' })).toBeDisabled();
        });

        it('does not propose the update of a draft initialized from another configuration than the active one', async () => {
            const user = userEvent.setup();
            serveWorkspace(draft);
            serveActiveConfiguration('another-nominal');
            renderWorkspace();

            await waitFor(() => expect(screen.getByRole('button', { name: 'Propose the update' })).toBeDisabled());
            expect(screen.getByRole('button', { name: 'Delete the draft' })).toBeEnabled();

            await user.hover(screen.getByRole('button', { name: 'Propose the update' }).parentElement!);
            expect(
                await screen.findByRole('tooltip', {
                    name: /The active configuration is no longer the one the draft was initialized from/,
                })
            ).toBeInTheDocument();
        });

        it('closes the proposal without success when it is rejected', async () => {
            const user = userEvent.setup();
            serveWorkspace(draft);
            server.use(
                http.post(`${WORKSPACES_URL}/:workspaceId/promotion`, () => {
                    // promoted meanwhile by another user for instance
                    serveActiveConfiguration('another-nominal');
                    return problem(
                        409,
                        'The workspace can not be promoted: the active NOMINAL configuration has changed since its creation'
                    );
                })
            );
            renderWorkspace();

            await user.click(await screen.findByRole('button', { name: 'Propose the update' }));
            await user.click(
                within(screen.getByRole('dialog', { name: 'Propose the update' })).getByRole('button', {
                    name: 'Propose',
                })
            );

            await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
            expect(snackSuccess).not.toHaveBeenCalled();
            await waitFor(() => expect(screen.getByRole('button', { name: 'Propose the update' })).toBeDisabled());
        });
    });

    it('shows an error with a retry when the workspace can not be loaded', async () => {
        const user = userEvent.setup();
        let requests = 0;
        server.use(
            http.get(WORKSPACES_URL, () => {
                requests += 1;
                return requests === 1 ? HttpResponse.json({ status: 500 }, { status: 500 }) : HttpResponse.json(draft);
            })
        );
        renderWorkspace();

        expect(await screen.findByText('Your draft could not be loaded.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Retry' }));

        expect(await screen.findByText('modifications of workspace-1')).toBeInTheDocument();
        expect(requests).toBe(2);
    });
});
