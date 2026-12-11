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
  explanation: string;
  /** Maintained for backward compatibility with older saved data */
  content: string;
  examples: string[];
  keyPoints: string[];
  category: ConceptCategory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ConceptState {
  concepts: Concept[];
  loading?: boolean;
  error?: string | null;
}

export interface CreateConceptPayload {
  title: string;
  description: string;
  explanation: string;
  examples: string[];
  keyPoints: string[];
  category: ConceptCategory;
  tags: string[];
}

export interface UpdateConceptPayload {
  id: string;
  changes: Partial<CreateConceptPayload>;
}
