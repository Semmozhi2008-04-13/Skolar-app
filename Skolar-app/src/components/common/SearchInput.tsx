import { Box, IconButton, Input } from "@chakra-ui/react";
import { Search, X } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string | Record<string, string>;
  size?: "sm" | "md" | "lg";
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  width = { base: "100%", sm: "280px" },
  size = "md",
}: SearchInputProps) {
  return (
    <Box position="relative" w={width}>
      <Box
        position="absolute"
        left="3"
        top="50%"
        transform="translateY(-50%)"
        color="mutedText"
        zIndex="1"
        pointerEvents="none"
      >
        <Search size={16} />
      </Box>

      <Input
        size={size}
        pl="9"
        pr={value ? "9" : "3"}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        bg="inputBg"
        borderColor="panelBorder"
      />

      {value && (
        <IconButton
          aria-label="Clear search"
          size="xs"
          variant="ghost"
          position="absolute"
          right="1.5"
          top="50%"
          transform="translateY(-50%)"
          onClick={() => onChange("")}
        >
          <X size={14} />
        </IconButton>
      )}
    </Box>
  );
}
