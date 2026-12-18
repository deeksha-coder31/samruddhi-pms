import { useStore } from "../../store/Store";
import { PageHead } from "../../components/ui";
import { AgreementsTable } from "../../components/Agreements";

export default function Agreements() {
  const { view } = useStore();
  return (
    <>
      <PageHead title="Agreements & MoU" sub="Every investment has a bond paper agreement and an MoU. Investors can view and download their own from the portal." />
      <AgreementsTable rows={view.investments.slice().sort((a, b) => b.start.localeCompare(a.start))} admin />
    </>
  );
}
