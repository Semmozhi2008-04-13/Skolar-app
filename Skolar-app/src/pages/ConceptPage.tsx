import { useNavigate } from "react-router-dom";
import { VStack } from "@chakra-ui/react";
import { ShieldAlert } from "lucide-react";

import { useAppSelector } from "../app/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import { canCreateCourse } from "../utils/permissions";
import { EmptyState } from "../components/common/EmptyState";
import { SectionHeading } from "../components/common/SectionHeading";
import { ConceptLibrary } from "../components/concepts/ConceptLibrary";

export function ConceptPage() {
  const navigate = useNavigate();
  const currentUser = useAppSelector(selectCurrentUser);

  if (!canCreateCourse(currentUser)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Creator permission required"
        description="Learners study concepts inside published courses. Switch to a Course Creator profile to edit the Concept Library."
        actionLabel="Back to dashboard"
        onAction={() => navigate("/dashboard")}
      />
    );
  }

  return (
    <VStack align="stretch" gap="6">
      <SectionHeading
        title="Concept Library"
        description="Author reusable technical concepts and attach them across course topics."
      />
      <ConceptLibrary />
    </VStack>
  );
}
