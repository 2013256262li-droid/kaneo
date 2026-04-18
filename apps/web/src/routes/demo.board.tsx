import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import BoardToolbar from "@/components/board/board-toolbar";
import { BoardEmptyState } from "@/components/board/board-empty-state";
import KanbanBoard from "@/components/kanban-board";
import ListView from "@/components/list-view";
import PageTitle from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { shortcuts } from "@/constants/shortcuts";
import { useBoardView } from "@/hooks/use-board-view";
import { createMockProject, getMockLabels, getMockUsers } from "@/mock/board-data";

const DEMO_PROJECT_ID = "demo-board-page";

const skeletonColumns = [
  { key: "col-todo", cards: 3 },
  { key: "col-progress", cards: 4 },
  { key: "col-review", cards: 2 },
  { key: "col-done", cards: 1 },
];

function BoardSkeleton() {
  return (
    <div className="flex h-full w-full gap-4 p-4 overflow-hidden">
      {skeletonColumns.map((col) => (
        <div key={col.key} className="flex w-72 shrink-0 flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <div className="h-3 w-3 rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-24 rounded bg-muted animate-pulse" />
            <div className="h-4 w-5 rounded bg-muted animate-pulse" />
          </div>
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: col.cards }, (_, i) => `${col.key}-${i}`).map(
              (cardKey) => (
                <div
                  key={cardKey}
                  className="rounded-lg border border-border bg-card p-3 space-y-2.5"
                >
                  <div className="h-3.5 w-4/5 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-3/5 rounded bg-muted animate-pulse" />
                  <div className="flex items-center gap-2 pt-1">
                    <div className="h-5 w-5 rounded-full bg-muted animate-pulse" />
                    <div className="h-3 w-16 rounded bg-muted animate-pulse" />
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

type ViewMode = "board" | "list";

export const Route = createFileRoute("/demo/board")({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const mockProject = createMockProject();
  const mockUsers = getMockUsers();
  const mockLabels = getMockLabels();

  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [isBoardSearchMounted, setIsBoardSearchMounted] = useState(false);
  const [isBoardSearchVisible, setIsBoardSearchVisible] = useState(false);
  const [boardSearchInput, setBoardSearchInput] =
    useState<HTMLInputElement | null>(null);

  const {
    filters,
    searchQuery,
    sort,
    hasActiveFilters,
    hasActiveSearch,
    sortedProject,
    updateFilter,
    updateLabelFilter,
    setSearchQuery,
    setSort,
    clearFilters,
    clearSearch,
  } = useBoardView(mockProject, DEMO_PROJECT_ID);

  useEffect(() => {
    if (hasActiveSearch && !isBoardSearchMounted) {
      setIsBoardSearchMounted(true);
      window.requestAnimationFrame(() => setIsBoardSearchVisible(true));
    }
  }, [hasActiveSearch, isBoardSearchMounted]);

  const handleClearAll = useCallback(() => {
    clearFilters();
    clearSearch();
    if (isBoardSearchMounted) {
      setIsBoardSearchVisible(false);
      window.setTimeout(() => setIsBoardSearchMounted(false), 180);
    }
  }, [clearFilters, clearSearch, isBoardSearchMounted]);

  const openBoardSearch = useCallback(() => {
    setIsBoardSearchMounted(true);
    window.requestAnimationFrame(() => setIsBoardSearchVisible(true));
  }, []);

  const closeBoardSearch = useCallback(() => {
    setIsBoardSearchVisible(false);
    window.setTimeout(() => setIsBoardSearchMounted(false), 180);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isFindShortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f";

      if (!isFindShortcut) return;

      event.preventDefault();
      openBoardSearch();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openBoardSearch]);

  useEffect(() => {
    if (!isBoardSearchMounted) return;
    window.requestAnimationFrame(() => boardSearchInput?.focus());
  }, [isBoardSearchMounted, boardSearchInput]);

  const boardHeaderSearch = isBoardSearchMounted ? (
    <div
      className={`relative w-[280px] origin-top transition-all duration-180 ease-out ${
        isBoardSearchVisible
          ? "translate-y-0 scale-y-100 opacity-100"
          : "pointer-events-none -translate-y-1 scale-y-95 opacity-0"
      }`}
    >
      <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
      <Input
        ref={setBoardSearchInput}
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !searchQuery.trim()) {
            closeBoardSearch();
          }
        }}
        onBlur={() => {
          if (!searchQuery.trim()) {
            closeBoardSearch();
          }
        }}
        placeholder={t("tasks:boardSearchPlaceholder")}
        className="h-7.5 [&_[data-slot=input]]:h-7 [&_[data-slot=input]]:leading-7 [&_[data-slot=input]]:pl-8 [&_[data-slot=input]]:pr-8 [&_[data-slot=input]]:text-xs [&_[data-slot=input]]:placeholder:text-xs [&_[data-slot=input]]:placeholder:leading-7"
      />
      {hasActiveSearch && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 -translate-y-1/2 h-7 w-7 hover:bg-transparent"
          onClick={() => {
            setSearchQuery("");
            boardSearchInput?.focus();
          }}
        >
          <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
        </Button>
      )}
    </div>
  ) : null;

  const boardContent = (
    <div className="relative flex flex-col h-full min-h-0 overflow-hidden">
      <div className="border-b border-border sticky top-0 z-10 bg-background">
        <div className="px-4 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-semibold text-foreground">
                Demo Project
              </h1>
              <span className="px-1.5 py-0.5 text-[10px] bg-muted text-muted-foreground rounded font-medium shrink-0">
                DEMO
              </span>
            </div>
            {boardHeaderSearch}
          </div>
        </div>

        <BoardToolbar
          project={mockProject}
          filters={filters}
          updateFilter={updateFilter}
          updateLabelFilter={updateLabelFilter}
          clearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          users={mockUsers}
          workspaceLabels={mockLabels}
          viewMode={viewMode}
          setViewMode={setViewMode as (mode: string) => void}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      <div className="flex h-full flex-1 overflow-hidden bg-background">
        {sortedProject ? (
          viewMode === "board" ? (
            <KanbanBoard
              project={sortedProject}
              disableDragDrop={sort.field !== "position"}
              hasActiveFilters={hasActiveFilters}
              hasActiveSearch={hasActiveSearch}
              searchQuery={searchQuery}
              onClearAll={handleClearAll}
            />
          ) : (
            <ListView
              project={sortedProject}
              disableDragDrop={sort.field !== "position"}
              hasActiveFilters={hasActiveFilters}
              hasActiveSearch={hasActiveSearch}
              searchQuery={searchQuery}
              onClearAll={handleClearAll}
            />
          )
        ) : (
          <BoardSkeleton />
        )}
      </div>
    </div>
  );

  return (
    <>
      <PageTitle title="Demo Board — Kaneo" hideAppName />
      <div className="min-h-screen bg-background flex flex-col w-full">
        {boardContent}
      </div>
    </>
  );
}
