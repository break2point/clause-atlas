import { use } from "react";
import { useParams, useSearchParams } from "wouter";
import { loadContract } from "../data/api";

export function ContractPage() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const contract = use(loadContract(id));
  return (
    <>
      <h1>{contract.summary.title}</h1>
      <p>
        {contract.paragraphs.length} paragraphs · {contract.flags.length} flags
      </p>
      <p>Selected flag: {params.get("flag") ?? "none"}</p>
    </>
  );
}
