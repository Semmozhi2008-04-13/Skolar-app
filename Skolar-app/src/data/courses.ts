import type { Course } from "../types/course";

export const courses: Course[] = [
  {
    id: "react-fundamentals",
    title: "React Fundamentals",
    description: "Learn the core concepts behind building React applications.",
    chapters: [
      {
        id: "ch1",
        title: "Getting Started",
        sections: [
          { id: "s1", title: "Introduction", conceptIds: ["c1"] },
          { id: "s2", title: "JSX Basics", conceptIds: ["c2"] },
        ],
      },
      {
        id: "ch2",
        title: "Building UI",
        sections: [
          { id: "s3", title: "Components", conceptIds: ["c3", "c4"] },
        ],
      },
    ],
  },
  {
    id: "react-advanced",
    title: "Advanced React",
    description: "Explore state sharing, hooks, and application navigation.",
    chapters: [
      {
        id: "ch3",
        title: "Advanced Concepts",
        sections: [
          { id: "s4", title: "Hooks", conceptIds: ["c5"] },
          { id: "s5", title: "Context API", conceptIds: ["c9"] },
        ],
      },
    ],
  },
];
