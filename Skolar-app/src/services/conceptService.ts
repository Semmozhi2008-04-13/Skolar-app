import type { Concept } from "../types/concept";
import { apiClient } from "./courseService";

export const conceptService = {
  async fetchConcepts(): Promise<Concept[]> {
    const { data } = await apiClient.get<{ concepts: Concept[] }>("/concepts");
    return data.concepts;
  },

  async createConcept(concept: Concept): Promise<Concept> {
    const { data } = await apiClient.post<{ concept: Concept }>(
      "/concepts",
      concept,
    );
    return data.concept;
  },

  async updateConcept(id: string, changes: Partial<Concept>): Promise<void> {
    await apiClient.patch(`/concepts/${id}`, changes);
  },

  async deleteConcept(conceptId: string): Promise<void> {
    await apiClient.delete(`/concepts/${conceptId}`);
  },

  async setConcepts(concepts: Concept[]): Promise<void> {
    await apiClient.put("/concepts", { concepts });
  },
};
