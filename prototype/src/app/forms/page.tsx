import type { Metadata } from "next";
import { Panel } from "@/components/ui/controls";
import { FormsList } from "@/components/todo/FormsList";

export const metadata: Metadata = { title: "Forms · Coach Today" };

/** S2 · Forms full page: the same FormsList as the To-Do panel's Forms tab. */
export default function FormsPage() {
  return (
    <div className="mx-auto w-full max-w-[1100px] pt-3">
      <header className="mb-4 px-1">
        <h1 className="text-xl font-medium text-text-1">Forms</h1>
        <p className="mt-1.5 text-[13px] leading-[1.45] text-text-5">
          Every form in one place. Required ones are on top. Optional forms never count against you, and events you
          didn&apos;t attend stay out of your way.
        </p>
      </header>
      <Panel aria-label="All forms" className="p-4 md:p-5">
        <FormsList variant="page" />
      </Panel>
    </div>
  );
}
