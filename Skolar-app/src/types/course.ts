export type Concept = {
  id: string;
  title: string;
};

export type Section = {
  id: string;
  title: string;
  conceptIds: string[];
};

export type Chapter = {
  id: string;
  title: string;
  sections: Section[];
};

export type Course = {
  id: string;
  title: string;
  description: string;
  chapters: Chapter[];
};