import { authClient } from "@/lib/auth-client";
import { getMockUsers, isDevMode } from "@/mock/board-data";

export type GetActiveWorkspaceUsersRequest = {
  workspaceId: string;
};

async function getActiveWorkspaceUsers({
  workspaceId,
}: GetActiveWorkspaceUsersRequest) {
  try {
    const { data, error } = await authClient.organization.listMembers({
      query: {
        organizationId: workspaceId,
      },
    });

    if (error) {
      throw new Error(error.message || "Failed to fetch workspace users");
    }

    return data || [];
  } catch (error) {
    if (isDevMode()) {
      console.warn(
        `[DEV MODE] Failed to fetch workspace users for ${workspaceId}, returning mock data`,
        error,
      );
      return getMockUsers();
    }
    throw error;
  }
}

export default getActiveWorkspaceUsers;
