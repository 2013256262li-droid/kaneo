import { client } from "@kaneo/libs";
import type { InferRequestType } from "hono/client";
import { getMockLabels, isDevMode } from "@/mock/board-data";

export type GetLabelsByTaskRequest = InferRequestType<
  (typeof client)["label"]["workspace"][":workspaceId"]["$get"]
>["param"];

async function getLabelsByTask({ workspaceId }: GetLabelsByTaskRequest) {
  try {
    const response = await client.label.workspace[":workspaceId"].$get({
      param: {
        workspaceId,
      },
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (isDevMode()) {
      console.warn(
        `[DEV MODE] Failed to fetch labels for workspace ${workspaceId}, returning mock data`,
        error,
      );
      return getMockLabels();
    }
    throw error;
  }
}

export default getLabelsByTask;
