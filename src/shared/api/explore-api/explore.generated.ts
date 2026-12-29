import { exploreBaseApi as api } from "shared/api/explore-api/explore-base-api";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    getNetworkModification: build.query<
      GetNetworkModificationApiResponse,
      GetNetworkModificationApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/explore/network-modifications/${queryArg.elementUuid}`,
      }),
    }),
    updateNetworkModification: build.mutation<
      UpdateNetworkModificationApiResponse,
      UpdateNetworkModificationApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/explore/network-modifications/${queryArg.elementUuid}`,
        method: "PUT",
        body: queryArg.body,
      }),
    }),
    duplicateExistingCase: build.mutation<
      DuplicateExistingCaseApiResponse,
      DuplicateExistingCaseApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/explore/cases/${queryArg.caseName}/duplicate-existing`,
        method: "POST",
        params: {
          sourceCaseUuid: queryArg.sourceCaseUuid,
          description: queryArg.description,
          parentDirectoryUuid: queryArg.parentDirectoryUuid,
        },
      }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as exploreGeneratedApi };
export type GetNetworkModificationApiResponse = /** status 200 OK */ string;
export type GetNetworkModificationApiArg = {
  elementUuid: string;
};
export type UpdateNetworkModificationApiResponse = unknown;
export type UpdateNetworkModificationApiArg = {
  elementUuid: string;
  body: string;
};
export type DuplicateExistingCaseApiResponse =
  /** status 201 Case has been duplicated and added to Explore */ string;
export type DuplicateExistingCaseApiArg = {
  caseName: string;
  sourceCaseUuid: string;
  description: string;
  parentDirectoryUuid: string;
};
export const {
  useGetNetworkModificationQuery,
  useUpdateNetworkModificationMutation,
  useDuplicateExistingCaseMutation,
} = injectedRtkApi;
