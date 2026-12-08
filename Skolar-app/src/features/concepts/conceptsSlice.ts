
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  Concept,
  ConceptState,
  CreateConceptPayload,
  UpdateConceptPayload,
} from "../../types/concept";

const initialState: ConceptState = {
  concepts: [],
};

const conceptSlice = createSlice({
  name: "concepts",
  initialState,
  reducers: {
    addConcept(state, action: PayloadAction<CreateConceptPayload>) {
      const now = new Date().toISOString();

      const concept: Concept = {
        id: crypto.randomUUID(),
        ...action.payload,
        createdAt: now,
        updatedAt: now,
      };

      state.concepts.push(concept);
    },

    updateConcept(state, action: PayloadAction<UpdateConceptPayload>) {
      const concept = state.concepts.find(
        (item) => item.id === action.payload.id
      );

      if (!concept) return;

      Object.assign(concept, action.payload.changes);
      concept.updatedAt = new Date().toISOString();
    },

    deleteConcept(state, action: PayloadAction<string>) {
      state.concepts = state.concepts.filter(
        (concept) => concept.id !== action.payload
      );
    },

    deleteMultipleConcepts(
      state,
      action: PayloadAction<string[]>
    ) {
      const ids = new Set(action.payload);

      state.concepts = state.concepts.filter(
        (concept) => !ids.has(concept.id)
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
