import type { Concept } from "../types/course";

export default function ConceptCard({ concept, attached, onAdd }: { concept: Concept; attached: boolean; onAdd: () => void }) {
  return <div className="concept-option"><span>{concept.title}</span><button className="text-button" disabled={attached} onClick={onAdd}>{attached ? "Added" : "+ Add"}</button></div>;
}
