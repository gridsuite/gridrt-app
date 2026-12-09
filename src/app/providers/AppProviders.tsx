/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
import { PropsWithChildren } from 'react';
import {
    CardErrorBoundary,
    getComputedLanguage,
    NotificationsProvider,
    PARAM_LANGUAGE,
    PARAM_THEME,
    SnackbarProvider,
} from '@gridsuite/commons-ui';
import { IntlProvider } from 'react-intl';
import { BrowserRouter } from 'react-router';
import { CssBaseline, StyledEngineProvider, ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { appMessages } from '../config/app-messages';
import { useNotificationsUrlGenerator } from '../../shared/api/ws/use-notifications-url-generator';
import { useGetConfigParameterWithFallback } from '../../features/app-parameters/hooks/use-get-config-parameter-with-fallback';
import { getAppTheme } from '../config/app-theme';
import { SnackRefRegisterer } from './SnackRefRegisterer';
import { store } from '../store/store';

const basename = new URL(document.querySelector('base')?.href ?? '').pathname;

export function AppProvidersWithoutStore({ children }: Readonly<PropsWithChildren>) {
    const { data: language } = useGetConfigParameterWithFallback(PARAM_LANGUAGE);
    const computedLanguage = getComputedLanguage(language);
    const { data: theme } = useGetConfigParameterWithFallback(PARAM_THEME);

    const urlMapper = useNotificationsUrlGenerator();

    return (
        <IntlProvider locale={computedLanguage} messages={appMessages[computedLanguage]}>
            <BrowserRouter basename={basename}>
                <StyledEngineProvider injectFirst>
                    <ThemeProvider theme={getAppTheme(theme)}>
                        <SnackbarProvider hideIconVariant={false}>
                            <SnackRefRegisterer />
                            <CssBaseline enableColorScheme />
                            <CardErrorBoundary>
                                <NotificationsProvider urls={urlMapper}>{children}</NotificationsProvider>
                            </CardErrorBoundary>
                        </SnackbarProvider>
                    </ThemeProvider>
                </StyledEngineProvider>
            </BrowserRouter>
        </IntlProvider>
    );
}

export default function AppProviders({ children }: Readonly<PropsWithChildren>) {
    return (
        <Provider store={store}>
            <AppProvidersWithoutStore>{children}</AppProvidersWithoutStore>
        </Provider>
    );
}
