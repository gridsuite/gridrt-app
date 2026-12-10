/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { BrowserRouter } from 'react-router';
import { CssBaseline, StyledEngineProvider, ThemeProvider } from '@mui/material';
import { it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import {
    DARK_THEME,
    LANG_ENGLISH,
    PARAM_DEVELOPER_MODE,
    PARAM_LANGUAGE,
    PARAM_THEME,
    SnackbarProvider,
} from '@gridsuite/commons-ui';
import { server } from 'test-utils/msw/server';
import { createTestContext } from 'test-utils/create-test-context';
import { appMessages } from 'app/config/app-messages';
import { getAppTheme } from 'app/config/app-theme';
import App from '../App';

vi.mock('uuid', () => ({ v4: () => '00000000-0000-0000-0000-000000000000' }));

const userParameters: Record<string, string> = {
    [PARAM_THEME]: DARK_THEME,
    [PARAM_LANGUAGE]: LANG_ENGLISH,
    [PARAM_DEVELOPER_MODE]: 'false',
};

vi.mock('@gridsuite/commons-ui', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@gridsuite/commons-ui')>()),
    initializeAuthenticationProd: vi.fn().mockResolvedValue(null),
    useNotificationsListener: vi.fn(),
    fetchAppsMetadata: vi.fn().mockResolvedValue([]),
}));

it('renders the authenticated home route', async () => {
    server.use(
        http.get('*/env.json', () =>
            HttpResponse.json({
                appsMetadataServerUrl: 'http://localhost:8070',
            })
        ),
        http.get('http://localhost:8070/version.json', () =>
            HttpResponse.json({
                deployVersion: 'test-version',
            })
        ),
        http.get('*/api/gateway/snapshot-refiner/v1/process/', () => HttpResponse.json([])),
        // User parameters loaded once logged in
        http.get('*/config/v1/applications/*/parameters/:name', ({ params }) =>
            HttpResponse.json({ name: params.name, value: userParameters[params.name as string] })
        )
    );

    const { wrapper: StoreProvider } = createTestContext();

    render(
        <IntlProvider locale="en" messages={appMessages.en}>
            <BrowserRouter>
                <StoreProvider>
                    <StyledEngineProvider injectFirst>
                        <ThemeProvider theme={getAppTheme(DARK_THEME)}>
                            <SnackbarProvider hideIconVariant={false}>
                                <CssBaseline />
                                <App />
                            </SnackbarProvider>
                        </ThemeProvider>
                    </StyledEngineProvider>
                </StoreProvider>
            </BrowserRouter>
        </IntlProvider>
    );
    expect(await screen.findByRole('heading', { name: 'Automatic process history' })).toBeVisible();
    expect(screen.getByRole('complementary')).toBeInTheDocument();
});
