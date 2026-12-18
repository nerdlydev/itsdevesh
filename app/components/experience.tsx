import { experience } from "../../lib/experience";
import { PhotoStrip } from "./photo-strip";
import * as s from "./styles";

export function Experience() {
  if (experience.length === 0) return null;

  return (
    <section className="section" data-reveal>
      <div className={`${s.sectionHead} breakout`}>
        <p className={s.sectionLabel}>Experience</p>
      </div>

      {/* each role sits inside a translucent dashed glass card */}
      <ol className="breakout flex flex-col gap-3" data-reveal data-stagger>
        {experience.map((job) => (
          <li key={job.company} className={`group ${s.glassCard}`}>
            <div className={s.rowHead}>
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="size-[6px] shrink-0 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]"
                />
                <span className={s.rowTitle}>
                  {job.href ? (
                    <a
                      href={job.href}
                      target="_blank"
                      rel="noreferrer"
                      className="transition-colors hover:text-accent-hover"
                    >
                      {job.company}
                    </a>
                  ) : (
                    job.company
                  )}
                </span>
              </span>
              {job.period && <span className={s.rowMeta}>{job.period}</span>}
            </div>

            <p className="mt-0.5 pl-[14px] font-mono text-[0.65rem] lowercase text-accent">
              {job.role}
            </p>
            <p className={`${s.rowDescRule} mt-2.5`}>
              {job.description}
            </p>

            {job.images && job.images.length > 0 && (
              <PhotoStrip images={job.images} label={job.company} />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
