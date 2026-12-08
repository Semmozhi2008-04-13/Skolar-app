import { Grid } from "@chakra-ui/react";
import {
  BookOpenCheck,
  CheckCircle2,
  FileEdit,
  FileText,
  FolderKanban,
  Globe,
} from "lucide-react";
import type { UserProfile } from "../../types/auth";
import type { Course } from "../../types/course";
import type { LearningProgress } from "../../types/progress";
import {
  getStudyProgressSummary,
  getWorkspaceStats,
} from "../../utils/courseHelpers";
import { StatCard } from "../common/StatCard";

interface DashboardStatsProps {
  allCourses: Course[];
  currentUser: UserProfile;
  progressRecords: LearningProgress[];
}

export function DashboardStats({
  allCourses,
  currentUser,
  progressRecords,
}: DashboardStatsProps) {
  const publishedCourses = allCourses.filter((c) => c.status === "published");
  const publishedStats = getWorkspaceStats(publishedCourses);

  const myCourses = allCourses.filter((c) => c.creatorId === currentUser.id);
  const myDrafts = myCourses.filter((c) => c.status === "draft").length;

  const userProgress = progressRecords.filter(
    (rec) => rec.learnerId === currentUser.id,
  );
  let startedCount = 0;
  let completedCount = 0;
  for (const course of publishedCourses) {
    const rec = userProgress.find((p) => p.courseId === course.id);
    const summary = getStudyProgressSummary(course, rec);
    if (summary.isCourseCompleted) {
      completedCount += 1;
    } else if (summary.hasStarted) {
      startedCount += 1;
    }
  }

  if (currentUser.role === "creator") {
    return (
      <Grid
        templateColumns={{
          base: "1fr",
          sm: "repeat(2, 1fr)",
          xl: "repeat(4, 1fr)",
        }}
        gap="4"
      >
        <StatCard
          label="Published courses"
          value={publishedStats.totalCourses}
          helperText={`${publishedStats.levelCounts.Beginner}B · ${publishedStats.levelCounts.Medium}M · ${publishedStats.levelCounts.Advanced}A`}
          icon={Globe}
          colorPalette="green"
        />
        <StatCard
          label="My courses"
          value={myCourses.length}
          helperText={`${myDrafts} draft${myDrafts === 1 ? "" : "s"}`}
          icon={FileEdit}
          colorPalette="blue"
        />
        <StatCard
          label="Published sections"
          value={publishedStats.totalSections}
          icon={FolderKanban}
          colorPalette="teal"
        />
        <StatCard
          label="Published topics"
          value={publishedStats.totalTopics}
          icon={FileText}
          colorPalette="purple"
        />
      </Grid>
    );
  }

  return (
    <Grid
      templateColumns={{
        base: "1fr",
        sm: "repeat(2, 1fr)",
        xl: "repeat(4, 1fr)",
      }}
      gap="4"
    >
      <StatCard
        label="Available courses"
        value={publishedStats.totalCourses}
        helperText={`${publishedStats.levelCounts.Beginner} Beginner · ${publishedStats.levelCounts.Medium} Medium · ${publishedStats.levelCounts.Advanced} Advanced`}
        icon={Globe}
        colorPalette="blue"
      />
      <StatCard
        label="In progress"
        value={startedCount}
        icon={BookOpenCheck}
        colorPalette="orange"
      />
      <StatCard
        label="Completed courses"
        value={completedCount}
        icon={CheckCircle2}
        colorPalette="green"
      />
      <StatCard
        label="Available topics"
        value={publishedStats.totalTopics}
        icon={FileText}
        colorPalette="purple"
      />
    </Grid>
  );
}
