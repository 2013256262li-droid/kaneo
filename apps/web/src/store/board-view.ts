import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { SortConfig } from "@/lib/sort-tasks";
import type { BoardFilters } from "@/hooks/use-task-filters";

export type BoardViewState = {
  filters: BoardFilters;
  searchQuery: string;
  sort: SortConfig;
};

const DEFAULT_FILTERS: BoardFilters = {
  status: null,
  priority: null,
  assignee: null,
  dueDate: null,
  labels: null,
};

const DEFAULT_SORT: SortConfig = {
  field: "position",
  direction: "asc",
};

export const DEFAULT_BOARD_VIEW_STATE: BoardViewState = {
  filters: { ...DEFAULT_FILTERS },
  searchQuery: "",
  sort: { ...DEFAULT_SORT },
};

type ProjectBoardState = Record<string, BoardViewState>;

type BoardViewStore = {
  projectStates: ProjectBoardState;
  getStateForProject: (projectId: string) => BoardViewState;
  setFilters: (projectId: string, filters: BoardFilters) => void;
  setSearchQuery: (projectId: string, searchQuery: string) => void;
  setSort: (projectId: string, sort: SortConfig) => void;
  updateFilter: (
    projectId: string,
    key: keyof BoardFilters,
    value: BoardFilters[keyof BoardFilters],
  ) => void;
  updateLabelFilter: (projectId: string, labelId: string) => void;
  clearFilters: (projectId: string) => void;
  resetAll: (projectId: string) => void;
};

function hasActiveFiltersForState(state: BoardViewState): boolean {
  return Object.values(state.filters).some(
    (filter) => Array.isArray(filter) ? filter.length > 0 : filter !== null,
  );
}

export const useBoardViewStore = create<BoardViewStore>()(
  persist(
    (set, get) => ({
      projectStates: {},

      getStateForProject: (projectId: string) => {
        return get().projectStates[projectId] ?? { ...DEFAULT_BOARD_VIEW_STATE };
      },

      setFilters: (projectId: string, filters: BoardFilters) => {
        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...state.getStateForProject(projectId),
              filters,
            },
          },
        }));
      },

      setSearchQuery: (projectId: string, searchQuery: string) => {
        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...state.getStateForProject(projectId),
              searchQuery,
            },
          },
        }));
      },

      setSort: (projectId: string, sort: SortConfig) => {
        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...state.getStateForProject(projectId),
              sort,
            },
          },
        }));
      },

      updateFilter: (
        projectId: string,
        key: keyof BoardFilters,
        value: BoardFilters[keyof BoardFilters],
      ) => {
        const currentState = get().getStateForProject(projectId);
        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...currentState,
              filters: {
                ...currentState.filters,
                [key]: value,
              },
            },
          },
        }));
      },

      updateLabelFilter: (projectId: string, labelId: string) => {
        const currentState = get().getStateForProject(projectId);
        const currentLabels = currentState.filters.labels || [];
        const isSelected = currentLabels.includes(labelId);

        let newLabels: string[] | null;
        if (isSelected) {
          newLabels = currentLabels.filter((id) => id !== labelId);
          if (newLabels.length === 0) newLabels = null;
        } else {
          newLabels = [...currentLabels, labelId];
        }

        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...currentState,
              filters: {
                ...currentState.filters,
                labels: newLabels,
              },
            },
          },
        }));
      },

      clearFilters: (projectId: string) => {
        const currentState = get().getStateForProject(projectId);
        set((state) => ({
          projectStates: {
            ...state.projectStates,
            [projectId]: {
              ...currentState,
              filters: { ...DEFAULT_FILTERS },
            },
          },
        }));
      },

      resetAll: (projectId: string) => {
        set((state) => {
          const newStates = { ...state.projectStates };
          delete newStates[projectId];
          return { projectStates: newStates };
        });
      },
    }),
    {
      name: "board-view-states",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export function useBoardViewForProject(projectId: string | undefined) {
  const projectState = useBoardViewStore((state) =>
    projectId ? state.projectStates[projectId] : undefined,
  );

  const boardViewState = projectState ?? { ...DEFAULT_BOARD_VIEW_STATE };
  const hasActiveFilters = hasActiveFiltersForState(boardViewState);
  const hasActiveSearch = boardViewState.searchQuery.trim().length > 0;

  const setFilters = (filters: BoardFilters) => {
    if (projectId) {
      useBoardViewStore.getState().setFilters(projectId, filters);
    }
  };

  const setSearchQuery = (searchQuery: string) => {
    if (projectId) {
      useBoardViewStore.getState().setSearchQuery(projectId, searchQuery);
    }
  };

  const setSort = (sort: SortConfig) => {
    if (projectId) {
      useBoardViewStore.getState().setSort(projectId, sort);
    }
  };

  const updateFilter = (
    key: keyof BoardFilters,
    value: BoardFilters[keyof BoardFilters],
  ) => {
    if (projectId) {
      useBoardViewStore.getState().updateFilter(projectId, key, value);
    }
  };

  const updateLabelFilter = (labelId: string) => {
    if (projectId) {
      useBoardViewStore.getState().updateLabelFilter(projectId, labelId);
    }
  };

  const clearFilters = () => {
    if (projectId) {
      useBoardViewStore.getState().clearFilters(projectId);
    }
  };

  const clearSearch = () => {
    if (projectId) {
      useBoardViewStore.getState().setSearchQuery(projectId, "");
    }
  };

  const resetAll = () => {
    if (projectId) {
      useBoardViewStore.getState().resetAll(projectId);
    }
  };

  return {
    ...boardViewState,
    hasActiveFilters,
    hasActiveSearch,
    setFilters,
    setSearchQuery,
    setSort,
    updateFilter,
    updateLabelFilter,
    clearFilters,
    clearSearch,
    resetAll,
  };
}
