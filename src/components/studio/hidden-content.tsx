import { aiTools, career, intro, numbers, profile, projects, sideProjects, stack } from "@/data/content";

/**
 * The whole portfolio as plain text, visually hidden. The studio is drawn in
 * WebGL, which search engines and screen readers can't read; this can.
 */
export function HiddenContent() {
  return (
    <div className="sr-only">
      <h1>{profile.name}</h1>
      <p>{profile.role} at HomeLane, since Feb 2024.</p>
      <p>
        I build the parts of a website that decide whether someone stays — pages that load fast, forms people actually
        finish, and the tracking that proves it.
      </p>

      <section id="about">
        <h2>About</h2>
        <p>{intro}</p>
        <ul>
          {career.map((c) => (
            <li key={c.role}>
              {c.role}, {c.place}, {c.when}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Numbers</h2>
        <ul>
          {numbers.map((n) => (
            <li key={n.label}>
              {n.label}: {n.prefix}
              {n.value}
              {n.suffix}. {n.note}
            </li>
          ))}
        </ul>
      </section>

      <section id="work">
        <h2>Work</h2>
        {projects.map((p) => (
          <article key={p.name}>
            <h3>{p.name}</h3>
            <p>
              {p.kind}. {p.role}. {p.summary}
            </p>
            <ul>
              {p.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p>Stack: {p.stack.join(", ")}</p>
            {p.href && <a href={p.href}>Visit {p.name}</a>}
          </article>
        ))}
      </section>

      <section>
        <h2>Side projects</h2>
        {sideProjects.map((s) => (
          <article key={s.name}>
            <h3>{s.name}</h3>
            <p>{s.line}</p>
            <a href={s.url}>Open {s.name}</a>
          </article>
        ))}
      </section>

      <section>
        <h2>Toolbox</h2>
        {stack.map((g) => (
          <p key={g.group}>
            {g.group}: {g.items.join(", ")}
          </p>
        ))}
        <p>Also building with: {aiTools.join(", ")}</p>
      </section>

      <section id="contact">
        <h2>Contact</h2>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.resume}>Résumé</a>
        <a href={profile.coverLetter}>Cover letter</a>
      </section>
    </div>
  );
}
