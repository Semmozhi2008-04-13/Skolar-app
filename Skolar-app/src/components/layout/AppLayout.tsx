import { NavLink, Outlet, useLocation } from "react-router-dom";
import { BookOpen, GraduationCap, LayoutDashboard, Search, Settings2, Sparkles } from "lucide-react";
import { Box, Button, Flex, HStack, Text, VStack } from "@chakra-ui/react";

const navItems = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
];

export function AppLayout() {
  const location = useLocation();

  return (
    <Flex minH="100vh" bg="appBg" color="fg" direction={{ base: "column", lg: "row" }}>
      <Box
        w={{ base: "100%", lg: "248px" }}
        bg="panelBg"
        borderRightWidth={{ base: 0, lg: "1px" }}
        borderBottomWidth={{ base: "1px", lg: 0 }}
        borderColor="panelBorder"
        px="5"
        py="6"
        flexShrink={0}
      >
        <HStack gap="3" mb="10">
          <Flex bg="brand.500" color="white" w="10" h="10" rounded="xl" align="center" justify="center">
            <GraduationCap size={22} />
          </Flex>
          <Box>
            <Text fontWeight="800" fontSize="xl" letterSpacing="-0.04em">skolar</Text>
            <Text fontSize="xs" color="mutedText">Learning workspace</Text>
          </Box>
        </HStack>

        <Text fontSize="xs" fontWeight="700" color="mutedText" letterSpacing="0.12em" mb="3">
          WORKSPACE
        </Text>
        <VStack align="stretch" gap="1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <NavLink key={item.to} to={item.to}>
                <HStack
                  px="3"
                  py="2.5"
                  rounded="lg"
                  bg={active ? "brand.50" : "transparent"}
                  color={active ? "brand.700" : "fg"}
                  fontWeight={active ? "700" : "500"}
                  _hover={{ bg: "bg.subtle" }}
                >
                  <Icon size={18} />
                  <Text fontSize="sm">{item.label}</Text>
                </HStack>
              </NavLink>
            );
          })}
          <HStack px="3" py="2.5" color="mutedText">
            <BookOpen size={18} />
            <Text fontSize="sm">My courses</Text>
          </HStack>
        </VStack>

        <Box mt="10" p="4" rounded="xl" bg="bg.subtle" borderWidth="1px" borderColor="panelBorder">
          <HStack mb="2" color="brand.600">
            <Sparkles size={16} />
            <Text fontSize="sm" fontWeight="700">Build with clarity</Text>
          </HStack>
          <Text fontSize="xs" color="mutedText" lineHeight="1.6">
            Organize knowledge into courses, chapters, sections and topics.
          </Text>
        </Box>
        <HStack mt={{ base: "4", lg: "auto" }} pt={{ lg: "10" }} color="mutedText">
          <Settings2 size={16} />
          <Text fontSize="xs">Workspace settings</Text>
        </HStack>
      </Box>

      <Box flex="1" minW="0">
        <Flex
          h="72px"
          px={{ base: "4", md: "8" }}
          bg="panelBg"
          borderBottomWidth="1px"
          borderColor="panelBorder"
          align="center"
          justify="space-between"
          gap="4"
        >
          <HStack color="mutedText" display={{ base: "none", sm: "flex" }}>
            <Search size={17} />
            <Text fontSize="sm">Your learning workspace</Text>
          </HStack>
          <HStack ml="auto">
            <Text fontSize="sm" color="mutedText" display={{ base: "none", md: "block" }}>
              Course authoring
            </Text>
            <Flex w="9" h="9" rounded="full" bg="brand.100" color="brand.700" align="center" justify="center" fontWeight="700" fontSize="sm">
              S
            </Flex>
          </HStack>
        </Flex>
        <Box px={{ base: "4", md: "8" }} py={{ base: "6", md: "8" }} maxW="1440px" mx="auto">
          <Outlet />
        </Box>
      </Box>
    </Flex>
  );
}
