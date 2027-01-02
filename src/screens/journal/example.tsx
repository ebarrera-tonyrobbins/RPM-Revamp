import { Icon } from "@/components/shared/icon";

/** What belongs here, shown with someone else's evening. The words come from the workbook, page 77. */
export function Example() {
  return (
    <section aria-labelledby="example" className="mt-12 max-w-prose md:mt-14">
      <h2 id="example" className="text-label text-muted">
        One mother&apos;s evening, from the course workbook
      </h2>
      <ul className="mt-4 flex flex-col gap-4 text-muted">
        <li className="text-heading font-medium tracking-tight text-pretty">“Telling jokes with my kids on the way to school”</li>
        <li className="text-heading font-medium tracking-tight text-pretty">“Sharing my day with my husband before we went to sleep”</li>
        <li className="flex gap-2.5">
          <Icon name="check" className="mt-1" />
          “Took time for myself for the first time in weeks!”
        </li>
      </ul>
      <p className="mt-6 text-label text-pretty text-muted">The first two are magic moments. The last one is a win. Results you reach come here by themselves, with their why.</p>
    </section>
  );
}
