import { CopyBibtex } from "@/components/copy-bibtex";

const BIBTEX = `@misc{sapkota2026strivings,
    title={"What Are You Really Trying to Do?": Co-Creating Life Goals from Everyday Computer Use},
    author={Shardul Sapkota and Matthew Jörke and Zane Sabbagh and Omar Shaikh and Grace Wang and James A. Landay},
    year={2026},
}`;

export default function Home() {
  return (
    <>
      <header className="mx-auto w-full max-w-3xl px-6 pt-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-700 fill-mode-both">
        <nav className="flex items-center justify-end gap-8 text-lg">
          <a
            href="https://arxiv.org/abs/2605.00497"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            Paper
          </a>
          <a
            href="https://github.com/sapkotashardul/YouBeAnything"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            Code
          </a>
        </nav>
      </header>

      <section className="mx-auto w-full max-w-3xl px-6 pt-16 animate-in fade-in-0 slide-in-from-bottom-2 duration-700 delay-500 fill-mode-both">
        <h1 className="rounded-2xl bg-background/55 px-4 py-3 font-[family-name:var(--font-instrument-serif)] text-5xl font-normal leading-[1.1] tracking-tight backdrop-blur-md sm:text-6xl">
          Co-Creating <em className="italic">Life Goals</em> from Everyday
          Computer Use
        </h1>
      </section>

      <section className="mx-auto w-full max-w-3xl px-6 pt-10 animate-in fade-in-0 slide-in-from-bottom-2 duration-700 delay-1000 fill-mode-both">
        <div className="flex flex-col gap-5 rounded-2xl bg-background/55 px-4 py-5 text-lg leading-8 text-foreground/85 backdrop-blur-md sm:text-xl sm:leading-9">
          <p>
            Recent advances in user modeling make it feasible to conduct
            open-ended inference over a person&rsquo;s everyday computer use.
            Existing systems only capture what a person is doing in the moment
            — not why they are doing it — limiting these systems to
            surface-level support.
          </p>
          <p>
            We introduce <em className="italic">striving co-creation</em>, a
            process for inferring broader life goals from unstructured
            observations of computer use. Grounded in{" "}
            <a
              href="https://en.wikipedia.org/wiki/Activity_theory"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-blue-600"
            >
              Activity Theory
            </a>{" "}
            and{" "}
            <a
              href="https://doi.org/10.1037/0022-3514.51.5.1058"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-blue-600"
            >
              Emmons&rsquo; personal strivings framework
            </a>
            , our system progressively constructs a hierarchical representation
            of a person&rsquo;s activities.
          </p>
          <p>
            Crucially, strivings are difficult to fully resolve from
            observation alone, as the same action can be driven by many
            different goals. Our system therefore supports an editing interface
            that gives people agency over how they are understood by the
            system, feeding their corrections back into subsequent rounds of
            striving induction.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-auto w-full max-w-3xl px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-700 delay-[1500ms] fill-mode-both">
        <CopyBibtex bibtex={BIBTEX} />
      </div>
    </>
  );
}
