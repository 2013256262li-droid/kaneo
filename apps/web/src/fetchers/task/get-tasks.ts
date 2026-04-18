import { client } from "@kaneo/libs";
import { createMockProject } from "@/mock/board-data";

async function getTasks(projectId: string) {
  try {
    const response = await client.task.tasks[":projectId"].$get({
      param: { projectId },
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const json = await response.json();
    return json.data;
  } catch (error) {
    console.warn(
      `[DEV] Failed to fetch tasks for project ${projectId}, returning mock data`,
      error,
    );
    return createMockProject();
  }
}

export default getTasks;
