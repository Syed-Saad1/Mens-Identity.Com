import { queryKeys } from "@/constants/query-keys";

export async function resetAuthCache(queryClient, user = null) {
  await queryClient.cancelQueries();

  queryClient.removeQueries();

  queryClient.setQueryData(queryKeys.auth.me, user);
}
