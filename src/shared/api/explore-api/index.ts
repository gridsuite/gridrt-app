/**
 * Copyright (c) 2026, RTE (http://www.rte-france.com)
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { exploreGeneratedApi } from './explore.generated';

export { exploreBaseApi } from './explore-base-api';
export {
    useDuplicateExistingCaseMutation,
    useGetNetworkModificationQuery,
    useUpdateNetworkModificationMutation,
} from './explore.generated';
export const { useLazyGetNetworkModificationQuery } = exploreGeneratedApi;
