import { useState } from "react";
import { Button, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { ChevronsDownUp, ChevronsUpDown, Plus } from "lucide-react";

interface CurriculumActionsProps {
  hasChapters: boolean;
  onAddChapter: (title: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function CurriculumActions({
  hasChapters,
  onAddChapter,
  onExpandAll,
  onCollapseAll,
}: CurriculumActionsProps) {
  const [chapterTitle, setChapterTitle] = useState("");

  function handleSubmit() {
    const trimmed = chapterTitle.trim();
    if (!trimmed) return;
    onAddChapter(trimmed);
    setChapterTitle("");
  }

  return (
    <VStack align="stretch" gap="2.5">
      <HStack justify="space-between" align="center">
        <Text fontSize="sm" fontWeight="semibold">
          Add new chapter
        </Text>

        {hasChapters && (
          <HStack gap="1">
            <Button size="xs" variant="ghost" onClick={onExpandAll}>
              <ChevronsUpDown size={13} />
              Expand
            </Button>
            <Button size="xs" variant="ghost" onClick={onCollapseAll}>
              <ChevronsDownUp size={13} />
              Collapse
            </Button>
          </HStack>
        )}
      </HStack>

      <HStack>
        <Input
          size="sm"
          placeholder="Enter chapter title..."
          value={chapterTitle}
          onChange={(e) => setChapterTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="sm"
          colorPalette="blue"
          onClick={handleSubmit}
          disabled={!chapterTitle.trim()}
        >
          <Plus size={15} />
          Add
        </Button>
      </HStack>
    </VStack>
  );
}
