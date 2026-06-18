import { GitFork } from "lucide-react";

export function RepositoryLink() {
  return (
    <a
      className="repository-link"
      href="https://github.com/K1ndredzzz/retail-credit-risk-lab"
      target="_blank"
      rel="noreferrer"
    >
      <GitFork size={17} />
      <span>K1ndredzzz/retail-credit-risk-lab</span>
    </a>
  );
}
