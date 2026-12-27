// A headline with one sentence per line.
export default function Lines({ children }) {
  return children.split(/(?<=\.)\s+/).map((l) => <span className="line" key={l}>{l} </span>);
}
