/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { ProcessType } from '../../shared/api/snapshot-refiner-api';

export const APP_PATHS = {
    home: '/',
    signInCallback: '/sign-in-callback',
    logoutCallback: '/logout-callback',
    notFound: '*',
    modificationsConfiguration: '/modifications-configuration',
    // not nested under the path above, which would match it as the tab of the auto mode
    sandboxModificationsConfiguration: '/sandbox/modifications-configuration',
    processHistory: {
        auto: '/process-history/auto',
        manual: '/process-history/manual',
        summary: (id: string, processType: ProcessType) =>
            `${processType === ProcessType.Manual ? APP_PATHS.processHistory.manual : APP_PATHS.processHistory.auto}/${id}`,
    },
};
