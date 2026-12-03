import type { Course } from "../types/course";

export const courses: Course[] = [
  {
    id: "course1",
    title: "React Fundamentals",
    description: "Learn React from basics to advanced.",

    chapters: [
      {
        id: "ch1",
        title: "Introduction to React",

        sections: [
          {
            id: "s1",
            title: "Getting Started",
            conceptIds: ["c1", "c2"],
          },
          {
            id: "s2",
            title: "Understanding Components",
            conceptIds: ["c3"],
          },
        ],
      },

      {
        id: "ch2",
        title: "React Core Concepts",

        sections: [
          {
            id: "s3",
            title: "Props and State",
            conceptIds: ["c4"],
          },
          {
            id: "s4",
            title: "React Hooks",
            conceptIds: ["c5"],
          },
        ],
      },
    ],
  },
];