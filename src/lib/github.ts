import { queryOptions } from "@tanstack/react-query";

import { fetchGithubActivity } from "./github-fetch";
import { getGithubActivity } from "./github.functions";
import { STATIC_HOST } from "./static-host";

export const githubActivityQuery = queryOptions({
  queryKey: ["github-activity"],
  // The static copy has no server, so the browser asks GitHub directly.
  queryFn: () => (STATIC_HOST ? fetchGithubActivity() : getGithubActivity()),
  staleTime: 10 * 60 * 1000,
});
