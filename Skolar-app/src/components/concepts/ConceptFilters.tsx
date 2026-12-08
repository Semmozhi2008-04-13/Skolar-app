import { Button, HStack, Text, VStack } from "@chakra-ui/react";
import { RotateCcw } from "lucide-react";
import type { ConceptCategory } from "../../types/concept";
import { CONCEPT_CATEGORIES } from "../../utils/conceptHelpers";
import { SearchInput } from "../common/SearchInput";

interface ConceptFiltersProps {
  query: string;
  onQueryChange: (value: string) => void;
  selectedCategory: ConceptCategory | "All";
  onCategoryChange: (category: ConceptCategory | "All") => void;
  totalCount: number;
  filteredCount: number;
  onClearFilters: () => void;
}

export function ConceptFilters({
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  totalCount,
  filteredCount,
  onClearFilters,
}: ConceptFiltersProps) {
  const hasActiveFilters = query.trim().length > 0 || selectedCategory !== "All";

  return (
    <VStack align="stretch" gap="3">
      <HStack justify="space-between" wrap="wrap" gap="3">
        <SearchInput
          value={query}
          onChange={onQueryChange}
          placeholder="Search concepts, tags, or content..."
          width={{ base: "100%", md: "320px" }}
        />

        <HStack gap="3">
          <Text fontSize="xs" color="mutedText">
            Showing {filteredCount} of {totalCount} concepts
          </Text>
          {hasActiveFilters && (
            <Button size="xs" variant="ghost" onClick={onClearFilters}>
              <RotateCcw size={13} />
              Clear filters
            </Button>
          )}
        </HStack>
      </HStack>

      <HStack gap="1.5" wrap="wrap">
        <Button
          size="xs"
          variant={selectedCategory === "All" ? "solid" : "outline"}
          colorPalette={selectedCategory === "All" ? "blue" : "gray"}
          onClick={() => onCategoryChange("All")}
        >
          All
        </Button>

        {CONCEPT_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <Button
              key={category}
              size="xs"
              variant={active ? "solid" : "outline"}
              colorPalette={active ? "blue" : "gray"}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </Button>
          );
        })}
      </HStack>
    </VStack>
  );
}
