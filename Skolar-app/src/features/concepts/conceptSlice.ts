import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { conceptService, getApiErrorMessage } from "../../services";
import { hydrateFromStorage } from "../../store/actions";
import type {
  Concept,
  ConceptState,
  CreateConceptPayload,
  UpdateConceptPayload,
} from "../../types/concept";
import { bootstrapFromServer } from "../sync/syncSlice";

const now = "2026-01-01T00:00:00.000Z";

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

function buildConceptRecord(payload: CreateConceptPayload & { id?: string }): Concept {
  const timestamp = new Date().toISOString();
  const explanation = payload.explanation.trim();
  return {
    id: payload.id ?? crypto.randomUUID(),
    title: payload.title.trim(),
    description: payload.description.trim(),
    explanation,
    content: explanation,
    examples: payload.examples.map((ex) => ex.trim()).filter(Boolean),
    keyPoints: payload.keyPoints.map((kp) => kp.trim()).filter(Boolean),
    category: payload.category,
    tags: payload.tags,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function applyUpdateConcept(
  state: ConceptState,
  payload: UpdateConceptPayload,
): void {
  const concept = state.concepts.find((item) => item.id === payload.id);
  if (!concept) return;

  const { changes } = payload;
  if (changes.title !== undefined) concept.title = changes.title.trim();
  if (changes.description !== undefined) {
    concept.description = changes.description.trim();
  }
  if (changes.explanation !== undefined) {
    concept.explanation = changes.explanation.trim();
    concept.content = concept.explanation;
  }
  if (changes.examples !== undefined) {
    concept.examples = changes.examples.map((ex) => ex.trim()).filter(Boolean);
  }
  if (changes.keyPoints !== undefined) {
    concept.keyPoints = changes.keyPoints.map((kp) => kp.trim()).filter(Boolean);
  }
  if (changes.category !== undefined) concept.category = changes.category;
  if (changes.tags !== undefined) concept.tags = changes.tags;

  concept.updatedAt = new Date().toISOString();
}

export const fetchConceptsThunk = createAsyncThunk<
  Concept[],
  void,
  { rejectValue: string }
>("concepts/fetchConceptsThunk", async (_arg, { rejectWithValue }) => {
  try {
    return await conceptService.fetchConcepts();
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const createConceptThunk = createAsyncThunk<
  Concept,
  CreateConceptPayload & { id?: string },
  { rejectValue: string }
>("concepts/createConceptThunk", async (payload, { rejectWithValue }) => {
  try {
    const concept = buildConceptRecord(payload);
    return await conceptService.createConcept(concept);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const updateConceptThunk = createAsyncThunk<
  UpdateConceptPayload,
  UpdateConceptPayload,
  { rejectValue: string }
>("concepts/updateConceptThunk", async (payload, { rejectWithValue }) => {
  try {
    await conceptService.updateConcept(payload.id, payload.changes);
    return payload;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const deleteConceptThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("concepts/deleteConceptThunk", async (conceptId, { rejectWithValue }) => {
  try {
    await conceptService.deleteConcept(conceptId);
    return conceptId;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const setConceptsThunk = createAsyncThunk<
  Concept[],
  Concept[],
  { rejectValue: string }
>("concepts/setConceptsThunk", async (concepts, { rejectWithValue }) => {
  try {
    await conceptService.setConcepts(concepts);
    return concepts;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

const initialState: ConceptState = {
  concepts: initialConcepts,
  loading: false,
  error: null,
};

const conceptSlice = createSlice({
  name: "concepts",
  initialState,
  reducers: {
    addConcept: {
      reducer(state, action: PayloadAction<Concept>) {
        state.concepts.unshift(action.payload);
      },
      prepare(payload: CreateConceptPayload & { id?: string }) {
        return { payload: buildConceptRecord(payload) };
      },
    },

    updateConcept(state, action: PayloadAction<UpdateConceptPayload>) {
      applyUpdateConcept(state, action.payload);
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
  extraReducers: (builder) => {
    builder
      .addCase(fetchConceptsThunk.fulfilled, (state, action) => {
        state.concepts = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(createConceptThunk.fulfilled, (state, action) => {
        state.concepts.unshift(action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(updateConceptThunk.fulfilled, (state, action) => {
        applyUpdateConcept(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteConceptThunk.fulfilled, (state, action) => {
        state.concepts = state.concepts.filter(
          (concept) => concept.id !== action.payload,
        );
        state.loading = false;
        state.error = null;
      })
      .addCase(setConceptsThunk.fulfilled, (state, action) => {
        state.concepts = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(bootstrapFromServer.fulfilled, (state, action) => {
        state.concepts = action.payload.concepts.concepts;
        state.loading = false;
        state.error = null;
      })
      .addCase(hydrateFromStorage, (state, action) => {
        if (action.payload.concepts) {
          state.concepts = action.payload.concepts.concepts;
        }
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("concepts/") &&
          action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action): action is PayloadAction<string | undefined> =>
          action.type.startsWith("concepts/") &&
          action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload ?? "Concept request failed.";
        },
      );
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
