import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  Concept,
  ConceptState,
  CreateConceptPayload,
  UpdateConceptPayload,
} from "../../types/concept";

const now = new Date().toISOString();

const initialConcepts: Concept[] = [
  {
    id: "concept-jsx",
    title: "JSX & Declarative UI",
    description:
      "Write HTML-like syntax inside JavaScript to describe component trees declaratively.",
    explanation:
      "JSX allows you to describe what the UI should look like for a given state rather than manually mutating DOM nodes.",
    content:
      "JSX allows you to describe what the UI should look like for a given state rather than manually mutating DOM nodes.",
    examples: [
      "const greeting = <h1>Hello, {user.name}</h1>;",
      "return <CourseCard title={course.title} />;",
    ],
    keyPoints: [
      "Expressions go inside curly braces {}",
      "Components must return a single root element or fragment",
      "Props pass read-only data downward",
    ],
    category: "Frontend",
    tags: ["react", "jsx", "ui"],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "concept-immutability",
    title: "Immutable State Updates",
    description:
      "Update state by creating new copies instead of mutating objects or arrays in place.",
    explanation:
      "Immutability makes state transitions predictable, simplifies change detection, and prevents subtle side effects across components.",
    content:
      "Immutability makes state transitions predictable, simplifies change detection, and prevents subtle side effects across components.",
    examples: [
      "const nextUser = { ...prevUser, name: 'Alex' };",
      "const nextItems = items.filter((item) => item.id !== removedId);",
    ],
    keyPoints: [
      "Use spread syntax for shallow object copies",
      "Use .map() and .filter() instead of .push() or .splice()",
      "Redux Toolkit uses Immer to keep reducer updates safe",
    ],
    category: "Programming",
    tags: ["state", "redux", "patterns"],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: "concept-rest-basics",
    title: "RESTful API Contracts",
    description:
      "Design predictable HTTP endpoints around resources, methods, and status codes.",
    explanation:
      "REST organizes server capabilities around resource URLs and standard HTTP verbs (GET, POST, PUT, PATCH, DELETE).",
    content:
      "REST organizes server capabilities around resource URLs and standard HTTP verbs (GET, POST, PUT, PATCH, DELETE).",
    examples: [
      "GET /api/courses -> 200 OK",
      "POST /api/courses -> 201 Created",
    ],
    keyPoints: [
      "Use nouns for resource paths (/courses, /chapters)",
      "Return 2xx codes for success and 4xx codes for client errors",
    ],
    category: "Backend",
    tags: ["http", "api", "architecture"],
    createdAt: now,
    updatedAt: now,
  },
];

const initialState: ConceptState = {
  concepts: initialConcepts,
};

const conceptSlice = createSlice({
  name: "concepts",
  initialState,
  reducers: {
    addConcept(state, action: PayloadAction<CreateConceptPayload>) {
      const timestamp = new Date().toISOString();
      const explanation = action.payload.explanation.trim();
      const concept: Concept = {
        id: crypto.randomUUID(),
        title: action.payload.title.trim(),
        description: action.payload.description.trim(),
        explanation,
        content: explanation,
        examples: action.payload.examples.map((ex) => ex.trim()).filter(Boolean),
        keyPoints: action.payload.keyPoints
          .map((kp) => kp.trim())
          .filter(Boolean),
        category: action.payload.category,
        tags: action.payload.tags,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      state.concepts.unshift(concept);
    },

    updateConcept(state, action: PayloadAction<UpdateConceptPayload>) {
      const concept = state.concepts.find(
        (item) => item.id === action.payload.id,
      );
      if (!concept) return;

      const { changes } = action.payload;
      if (changes.title !== undefined) concept.title = changes.title.trim();
      if (changes.description !== undefined) {
        concept.description = changes.description.trim();
      }
      if (changes.explanation !== undefined) {
        concept.explanation = changes.explanation.trim();
        concept.content = concept.explanation;
      }
      if (changes.examples !== undefined) {
        concept.examples = changes.examples
          .map((ex) => ex.trim())
          .filter(Boolean);
      }
      if (changes.keyPoints !== undefined) {
        concept.keyPoints = changes.keyPoints
          .map((kp) => kp.trim())
          .filter(Boolean);
      }
      if (changes.category !== undefined) concept.category = changes.category;
      if (changes.tags !== undefined) concept.tags = changes.tags;

      concept.updatedAt = new Date().toISOString();
    },

    deleteConcept(state, action: PayloadAction<string>) {
      state.concepts = state.concepts.filter(
        (concept) => concept.id !== action.payload,
      );
    },

    deleteMultipleConcepts(state, action: PayloadAction<string[]>) {
      const ids = new Set(action.payload);
      state.concepts = state.concepts.filter(
        (concept) => !ids.has(concept.id),
      );
    },

    setConcepts(state, action: PayloadAction<Concept[]>) {
      state.concepts = action.payload;
    },
  },
});

export const {
  addConcept,
  updateConcept,
  deleteConcept,
  deleteMultipleConcepts,
  setConcepts,
} = conceptSlice.actions;

export default conceptSlice.reducer;

export const selectConcepts = (state: { concepts: ConceptState }) =>
  state.concepts.concepts;

export const selectConceptById = (
  state: { concepts: ConceptState },
  conceptId: string,
) => state.concepts.concepts.find((concept) => concept.id === conceptId);
