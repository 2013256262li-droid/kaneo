import { DEFAULT_COLUMNS } from "@/constants/columns";
import type { ProjectWithTasks } from "@/types/project";
import type Task from "@/types/task";

const MOCK_PROJECT_ID = "mock-project-001";
const MOCK_WORKSPACE_ID = "mock-workspace-001";

const MOCK_USERS = [
  {
    userId: "user-1",
    user: { name: "Alice Chen", image: null },
    role: "admin",
  },
  {
    userId: "user-2",
    user: { name: "Bob Smith", image: null },
    role: "member",
  },
  {
    userId: "user-3",
    user: { name: "Carol Wang", image: null },
    role: "member",
  },
];

const MOCK_LABELS = [
  { id: "label-1", name: "Bug", color: "red" },
  { id: "label-2", name: "Feature", color: "purple" },
  { id: "label-3", name: "Documentation", color: "teal" },
  { id: "label-4", name: "Urgent", color: "orange" },
  { id: "label-5", name: "Good first issue", color: "green" },
];

function createMockTask(
  id: string,
  title: string,
  status: string,
  options: {
    number?: number;
    description?: string;
    priority?: string | null;
    dueDate?: string | null;
    userId?: string | null;
    labels?: Array<{ id: string; name: string; color: string }>;
    position?: number;
  } = {},
): Task {
  const now = new Date();
  return {
    id,
    title,
    number: options.number ?? parseInt(id.split("-")[1], 10) || 1,
    description: options.description ?? null,
    status,
    priority: options.priority ?? null,
    startDate: null,
    dueDate: options.dueDate ?? null,
    position: options.position ?? 0,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    userId: options.userId ?? null,
    assigneeId: options.userId ?? null,
    assigneeName: options.userId
      ? MOCK_USERS.find((u) => u.userId === options.userId)?.user?.name ?? null
      : null,
    assigneeImage: null,
    projectId: MOCK_PROJECT_ID,
    columnId: status,
    labels: options.labels ?? [],
    externalLinks: [],
  };
}

export function createMockProject(): ProjectWithTasks {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  const columns = [
    {
      id: DEFAULT_COLUMNS[0].id,
      name: DEFAULT_COLUMNS[0].name,
      position: 0,
      isFinal: false,
      projectId: MOCK_PROJECT_ID,
      workspaceId: MOCK_WORKSPACE_ID,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasks: [
        createMockTask("task-1", "Set up project repository", "to-do", {
          number: 1,
          description: "Initialize git repository and CI/CD pipeline",
          priority: "high",
          labels: [MOCK_LABELS[1]],
          position: 0,
        }),
        createMockTask("task-2", "Write API documentation", "to-do", {
          number: 2,
          description: "Document all API endpoints with examples",
          priority: "medium",
          userId: "user-3",
          labels: [MOCK_LABELS[2]],
          position: 1,
        }),
        createMockTask("task-3", "Add dark mode support", "to-do", {
          number: 7,
          priority: "low",
          dueDate: nextWeek.toISOString(),
          position: 2,
        }),
        createMockTask("task-8", "Fix login validation bug", "to-do", {
          number: 13,
          priority: "urgent",
          userId: "user-1",
          labels: [MOCK_LABELS[0], MOCK_LABELS[3]],
          dueDate: tomorrow.toISOString(),
          position: 3,
        }),
      ],
    },
    {
      id: DEFAULT_COLUMNS[1].id,
      name: DEFAULT_COLUMNS[1].name,
      position: 1,
      isFinal: false,
      projectId: MOCK_PROJECT_ID,
      workspaceId: MOCK_WORKSPACE_ID,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasks: [
        createMockTask("task-4", "Implement user authentication", "in-progress", {
          number: 3,
          description: "Add OAuth login with GitHub and Google",
          priority: "high",
          userId: "user-1",
          labels: [MOCK_LABELS[1]],
          position: 0,
        }),
        createMockTask("task-5", "Design dashboard UI", "in-progress", {
          number: 4,
          description: "Create Figma designs for the main dashboard",
          priority: "medium",
          userId: "user-2",
          position: 1,
        }),
        createMockTask("task-9", "Improve search performance", "in-progress", {
          number: 10,
          priority: "medium",
          dueDate: nextWeek.toISOString(),
          position: 2,
        }),
      ],
    },
    {
      id: DEFAULT_COLUMNS[2].id,
      name: DEFAULT_COLUMNS[2].name,
      position: 2,
      isFinal: false,
      projectId: MOCK_PROJECT_ID,
      workspaceId: MOCK_WORKSPACE_ID,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasks: [
        createMockTask("task-6", "Code review for task API", "in-review", {
          number: 5,
          description: "Review the new task CRUD API implementation",
          priority: "medium",
          userId: "user-2",
          labels: [MOCK_LABELS[2]],
          position: 0,
        }),
        createMockTask("task-10", "Update changelog", "in-review", {
          number: 11,
          priority: "low",
          userId: "user-3",
          position: 1,
        }),
      ],
    },
    {
      id: DEFAULT_COLUMNS[3].id,
      name: DEFAULT_COLUMNS[3].name,
      position: 3,
      isFinal: true,
      projectId: MOCK_PROJECT_ID,
      workspaceId: MOCK_WORKSPACE_ID,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tasks: [
        createMockTask("task-7", "Setup development environment", "done", {
          number: 6,
          description: "Docker compose and local dev setup",
          priority: "high",
          userId: "user-1",
          labels: [MOCK_LABELS[4]],
          position: 0,
        }),
        createMockTask("task-11", "Add project logo", "done", {
          number: 12,
          priority: "low",
          position: 1,
        }),
        createMockTask("task-12", "Configure ESLint", "done", {
          number: 8,
          priority: "medium",
          userId: "user-1",
          position: 2,
        }),
        createMockTask("task-13", "Setup Prettier", "done", {
          number: 9,
          priority: "medium",
          userId: "user-1",
          position: 3,
        }),
      ],
    },
  ];

  return {
    id: MOCK_PROJECT_ID,
    name: "Demo Project",
    slug: "demo-project",
    icon: "list-checks",
    workspaceId: MOCK_WORKSPACE_ID,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    archivedAt: null,
    archived: false,
    columns,
    archivedTasks: [],
    plannedTasks: [],
    description: "A demo project with mock data for development and testing",
    visibility: "private",
  };
}

export function getMockUsers() {
  return MOCK_USERS;
}

export function getMockLabels() {
  return MOCK_LABELS.map((label) => ({
    ...label,
    projectId: MOCK_PROJECT_ID,
    workspaceId: MOCK_WORKSPACE_ID,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}
