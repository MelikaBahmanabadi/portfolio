import { queryOptions } from "@tanstack/react-query";

import { getGithubActivity } from "./github.functions";

export const githubActivityQuery = queryOptions({
  queryKey: ["github-activity"],
  queryFn: () => getGithubActivity(),
  staleTime: 10 * 60 * 1000,
});
