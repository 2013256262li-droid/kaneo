import { useQueryClient } from "@tanstack/react-query";
import { addWeeks, endOfWeek, isWithinInterval, startOfWeek } from "date-fns";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { ProjectWithTasks } from "@/types/project";
import type Task from "@/types/task";
import { DUE_DATE_FILTER_VALUES } from "./use-task-filters";
import {
  useBoardViewStore,
  useBoardViewForProject,
} from "@/store/board-view";
import type { BoardFilters } from "./use-task-filters";
import type { SortConfig } from "@/lib/sort-tasks";
import { sortTasks } from "@/lib/sort-tasks";

export { type BoardFilters, DUE_DATE_FILTER_VALUES } from "./use-task-filters";

export type UseBoardViewResult = {
  filters: BoardFilters;
  searchQuery: string;
  sort: SortConfig;
  hasActiveFilters: boolean;
  hasActiveSearch: boolean;
  filteredProject: ProjectWithTasks | null;
  sortedProject: ProjectWithTasks | null;
  updateFilter: (
    key: keyof BoardFilters,
    value: BoardFilters[keyof BoardFilters],
  ) => void;
  updateLabelFilter: (labelId: string) => void;
  setSearchQuery: (query: string) => void;
  setSort: (sort: SortConfig) => void;
  clearFilters: () => void;
  clearSearch: () => void;
  resetAll: () => void;
};

export function useBoardView(
  project: ProjectWithTasks | null | undefined,
  projectId?: string,
): UseBoardViewResult {
  const queryClient = useQueryClient();

  const storeState = useSyncExternalStore(
    useBoardViewStore.subscribe,
    () => useBoardViewStore.getState(),
  );

  const boardView = useBoardViewForProject(projectId);

  const getTaskLabels = useCallback(
    (taskId: string) => {
      const queryKey = ["labels", taskId];
      const cachedData = queryClient.getQueryData(queryKey) as
        | Array<{ id: string; name: string; color: string }>
        | undefined;
      return cachedData || [];
    },
    [queryClient],
  );

  const filterTasks = useCallback(
    (tasks: Task[]): Task[] => {
      const normalizedTextQuery = boardView.searchQuery?.trim().toLowerCase();

      return tasks.filter((task) => {
        if (normalizedTextQuery) {
          const title = task.title?.toLowerCase() ?? "";
          const description = task.description?.toLowerCase() ?? "";
          const matchesText =
            title.includes(normalizedTextQuery) ||
            description.includes(normalizedTextQuery);

          if (!matchesText) {
            return false;
          }
        }

        if (
          boardView.filters.status &&
          boardView.filters.status.length > 0 &&
          !boardView.filters.status.includes(task.status)
        ) {
          return false;
        }

        if (
          boardView.filters.priority &&
          boardView.filters.priority.length > 0 &&
          !boardView.filters.priority.includes(task.priority ?? "")
        ) {
          return false;
        }

        if (
          boardView.filters.assignee &&
          boardView.filters.assignee.length > 0 &&
          !boardView.filters.assignee.includes(task.userId ?? "")
        ) {
          return false;
        }

        if (
          boardView.filters.dueDate &&
          boardView.filters.dueDate.length > 0
        ) {
          const today = new Date();
          const taskDate = task.dueDate ? new Date(task.dueDate) : null;

          const matchesAnyDueDate = boardView.filters.dueDate.some(
            (dueDateFilter) => {
              if (dueDateFilter === DUE_DATE_FILTER_VALUES.noDueDate) {
                return !task.dueDate;
              }

              if (!taskDate) {
                return false;
              }

              switch (dueDateFilter) {
                case DUE_DATE_FILTER_VALUES.dueThisWeek: {
                  const weekStart = startOfWeek(today);
                  const weekEnd = endOfWeek(today);
                  return isWithinInterval(taskDate, {
                    start: weekStart,
                    end: weekEnd,
                  });
                }
                case DUE_DATE_FILTER_VALUES.dueNextWeek: {
                  const nextWeekStart = startOfWeek(addWeeks(today, 1));
                  const nextWeekEnd = endOfWeek(addWeeks(today, 1));
                  return isWithinInterval(taskDate, {
                    start: nextWeekStart,
                    end: nextWeekEnd,
                  });
                }
                default:
                  return false;
              }
            },
          );

          if (!matchesAnyDueDate) {
            return false;
          }
        }

        if (
          boardView.filters.labels &&
          boardView.filters.labels.length > 0
        ) {
          const taskLabels = getTaskLabels(task.id);
          const taskLabelIds = taskLabels.map((label) => label.id);

          const hasMatchingLabel = boardView.filters.labels.some((labelId) =>
            taskLabelIds.includes(labelId),
          );

          if (!hasMatchingLabel) {
            return false;
          }
        }

        return true;
      });
    },
    [boardView.filters, boardView.searchQuery, getTaskLabels],
  );

  const filteredProject = useMemo(() => {
    if (!project) return null;

    return {
      ...project,
      columns:
        project.columns?.map((column) => ({
          ...column,
          tasks: filterTasks(column.tasks),
        })) ?? [],
    };
  }, [project, filterTasks]);

  const sortedProject = useMemo(() => {
    if (!filteredProject || boardView.sort.field === "position") {
      return filteredProject;
    }
    return {
      ...filteredProject,
      columns: filteredProject.columns.map((column) => ({
        ...column,
        tasks: sortTasks(column.tasks, boardView.sort),
      })),
    };
  }, [filteredProject, boardView.sort]);

  const hasActiveSearch = boardView.searchQuery.trim().length > 0;

  const clearSearch = useCallback(() => {
    if (projectId) {
      useBoardViewStore.getState().setSearchQuery(projectId, "");
    }
  }, [projectId]);

  return {
    filters: boardView.filters,
    searchQuery: boardView.searchQuery,
    sort: boardView.sort,
    hasActiveFilters: boardView.hasActiveFilters,
    hasActiveSearch,
    filteredProject,
    sortedProject,
    updateFilter: boardView.updateFilter,
    updateLabelFilter: boardView.updateLabelFilter,
    setSearchQuery: boardView.setSearchQuery,
    setSort: boardView.setSort,
    clearFilters: boardView.clearFilters,
    clearSearch,
    resetAll: boardView.resetAll,
  };
}
