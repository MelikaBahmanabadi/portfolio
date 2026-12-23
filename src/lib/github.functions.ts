import { createServerFn } from "@tanstack/react-start";

import { fetchGithubActivity } from "./github.server";

export const getGithubActivity = createServerFn({ method: "GET" }).handler(async () => fetchGithubActivity());

