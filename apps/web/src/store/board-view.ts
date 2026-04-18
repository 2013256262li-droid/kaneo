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

const DEFAULT_STATE: BoardViewState = {
  filters: DEFAULT_FILTERS,
  searchQuery: "",
  sort: DEFAULT_SORT,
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

export const useBoardViewStore = create<BoardViewStore>()(
  persist(
    (set, get) => ({
      projectStates: {},

      getStateForProject: (projectId: string) => {
        return get().projectStates[projectId] ?? { ...DEFAULT_STATE };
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
  const store = useBoardViewStore();

  if (!projectId) {
    return {
      ...DEFAULT_STATE,
      hasActiveFilters: false,
      setFilters: () => {},
      setSearchQuery: () => {},
      setSort: () => {},
      updateFilter: () => {},
      updateLabelFilter: () => {},
      clearFilters: () => {},
      resetAll: () => {},
    };
  }

  const state = store.getStateForProject(projectId);
  const hasActiveFilters = Object.values(state.filters).some(
    (filter) => Array.isArray(filter) ? filter.length > 0 : filter !== null,
  );

  return {
    ...state,
    hasActiveFilters,
    setFilters: (filters: BoardFilters) => store.setFilters(projectId, filters),
    setSearchQuery: (searchQuery: string) =>
      store.setSearchQuery(projectId, searchQuery),
    setSort: (sort: SortConfig) => store.setSort(projectId, sort),
    updateFilter: (
      key: keyof BoardFilters,
      value: BoardFilters[keyof BoardFilters],
    ) => store.updateFilter(projectId, key, value),
    updateLabelFilter: (labelId: string) =>
      store.updateLabelFilter(projectId, labelId),
    clearFilters: () => store.clearFilters(projectId),
    resetAll: () => store.resetAll(projectId),
  };
}
