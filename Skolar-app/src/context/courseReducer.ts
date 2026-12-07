import type { CourseAction, CourseState } from "../types/course";

const makeId = () => crypto.randomUUID();

export function courseReducer(state: CourseState, action: CourseAction): CourseState {
  switch (action.type) {
    case "ADD_COURSE": {
      const course = {
        id: makeId(),
        title: action.payload.title.trim(),
        description: action.payload.description.trim(),
        chapters: [],
      };
      return { ...state, courses: [...state.courses, course] };
    }
    case "UPDATE_COURSE":
      return {
        ...state,
        courses: state.courses.map((course) =>
          course.id === action.payload.courseId
            ? { ...course, title: action.payload.title.trim(), description: action.payload.description.trim() }
            : course
        ),
      };
    case "DELETE_COURSE":
      return { ...state, courses: state.courses.filter((course) => course.id !== action.payload.courseId) };
    case "ADD_CHAPTER":
      return {
        ...state,
        courses: state.courses.map((course) =>
          course.id === action.payload.courseId
            ? { ...course, chapters: [...course.chapters, { id: makeId(), title: action.payload.title.trim(), sections: [] }] }
            : course
        ),
      };
    case "RENAME_CHAPTER":
    case "DELETE_CHAPTER":
    case "ADD_SECTION":
    case "RENAME_SECTION":
    case "DELETE_SECTION":
    case "ADD_CONCEPT":
    case "REMOVE_CONCEPT": {
      const { courseId } = action.payload;
      return {
        ...state,
        courses: state.courses.map((course) => {
          if (course.id !== courseId) return course;
          return {
            ...course,
            chapters: course.chapters.flatMap((chapter) => {
              if ("chapterId" in action.payload && chapter.id !== action.payload.chapterId) return [chapter];
              switch (action.type) {
                case "RENAME_CHAPTER":
                  return [{ ...chapter, title: action.payload.title.trim() }];
                case "DELETE_CHAPTER":
                  return [];
                case "ADD_SECTION":
                  return [{ ...chapter, sections: [...chapter.sections, { id: makeId(), title: action.payload.title.trim(), conceptIds: [] }] }];
                case "RENAME_SECTION":
                  return [{ ...chapter, sections: chapter.sections.map((section) => section.id === action.payload.sectionId ? { ...section, title: action.payload.title.trim() } : section) }];
                case "DELETE_SECTION":
                  return [{ ...chapter, sections: chapter.sections.filter((section) => section.id !== action.payload.sectionId) }];
                case "ADD_CONCEPT":
                  return [{ ...chapter, sections: chapter.sections.map((section) => section.id === action.payload.sectionId && !section.conceptIds.includes(action.payload.conceptId) ? { ...section, conceptIds: [...section.conceptIds, action.payload.conceptId] } : section) }];
                case "REMOVE_CONCEPT":
                  return [{ ...chapter, sections: chapter.sections.map((section) => section.id === action.payload.sectionId ? { ...section, conceptIds: section.conceptIds.filter((id) => id !== action.payload.conceptId) } : section) }];
                default:
                  return [chapter];
              }
            }),
          };
        }),
      };
    }
    case "SELECT_SECTION":
      return { ...state, selectedSectionId: action.payload.sectionId };
    default:
      return state;
  }
}
