import { ClipboardList, Filter, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

type BoardEmptyStateProps = {
  hasActiveFilters: boolean;
  hasActiveSearch: boolean;
  searchQuery?: string;
  onClearFilters?: () => void;
  onClearSearch?: () => void;
};

export function BoardEmptyState({
  hasActiveFilters,
  hasActiveSearch,
  searchQuery = "",
  onClearFilters,
  onClearSearch,
}: BoardEmptyStateProps) {
  const { t } = useTranslation();

  const hasAnyFilter = hasActiveFilters || hasActiveSearch;

  const handleClearAll = () => {
    onClearFilters?.();
    onClearSearch?.();
  };

  if (hasAnyFilter) {
    return (
      <Empty>
        <EmptyMedia variant="icon">
          <Filter className="h-5 w-5 text-muted-foreground" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>{t("tasks:boardEmpty.noMatchingTasks")}</EmptyTitle>
          <EmptyDescription>
            {hasActiveSearch && hasActiveFilters
              ? t("tasks:boardEmpty.noMatchSearchAndFilter", {
                  query: searchQuery,
                })
              : hasActiveSearch
                ? t("tasks:boardEmpty.noMatchSearch", { query: searchQuery })
                : t("tasks:boardEmpty.noMatchFilter")}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="secondary" size="sm" onClick={handleClearAll}>
            {t("common:actions.clearAllFilters")}
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Empty>
      <EmptyMedia variant="icon">
        <ClipboardList className="h-5 w-5 text-muted-foreground" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>{t("tasks:boardEmpty.noTasks")}</EmptyTitle>
        <EmptyDescription>
          {t("tasks:boardEmpty.noTasksSubtitle")}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function BoardSearchEmptyState({
  searchQuery,
  onClearSearch,
}: {
  searchQuery: string;
  onClearSearch?: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Empty>
      <EmptyMedia variant="icon">
        <Search className="h-5 w-5 text-muted-foreground" />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>{t("tasks:boardEmpty.noMatchingTasks")}</EmptyTitle>
        <EmptyDescription>
          {t("tasks:boardEmpty.noMatchSearch", { query: searchQuery })}
        </EmptyDescription>
      </EmptyHeader>
      {onClearSearch && (
        <EmptyContent>
          <Button variant="secondary" size="sm" onClick={onClearSearch}>
            {t("tasks:boardEmpty.clearSearch")}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
