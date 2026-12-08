
export type ConceptCategory =
  | "Programming"
  | "Frontend"
  | "Backend"
  | "Database"
  | "Computer Science"
  | "Tools"
  | "Other";

export interface Concept {
  id: string;
  title: string;
  description: string;
  content: string;
  category: ConceptCategory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ConceptState {
  concepts: Concept[];
}

export interface CreateConceptPayload {
  title: string;
  description: string;
  content: string;
  category: ConceptCategory;
  tags: string[];
}

export interface UpdateConceptPayload {
  id: string;
  changes: Partial<CreateConceptPayload>;
}
