export function CaseStudy() {
  return (
    <>
      <p className="eyebrow">Case study</p>
      <h1 className="page-title">The system I built at work, rebuilt in public.</h1>
      <p className="page-lede">
        For the last few years I have worked on a learning platform that is split into nine micro-frontends. I built the
        design system that all nine use. It lives in a private repo behind a company login, so nobody outside can see it.
        This site is my attempt to fix that: the same problems, solved again from scratch, in public.
      </p>

      <h2 className="section">What the original problem was</h2>
      <p>
        Nine applications, three versions of the product, and a designer producing screens faster than nine teams could
        agree on what a button was. Every app had its own copy of a table, its own modal, its own idea of what 14px grey
        meant. A change to one screen was nine conversations.
      </p>
      <p>
        The design system was the answer to that: one package of components, one set of tokens, one place to fix a bug.
        A UI/UX designer owned the visual design. I built the components, released them as a versioned npm package,
        maintained the repo, wrote the usage documentation, and pushed back with suggestions when a design would have
        been expensive or inaccessible to build as drawn.
      </p>

      <h2 className="section">What was actually hard</h2>
      <p>
        Not the components. A button is a button. The hard part was that nine apps had already grown in different
        directions, and each one needed the same component to survive contact with its own layout, its own data shapes
        and its own idea of spacing. Getting a component pixel-perfect and then making it flexible enough to fit nine
        places without forking it is the work.
      </p>
      <p>
        The clearest example is a table. It started as a fixed set of columns and that was wrong within a month. It ended
        up with cells that accept a React node, plus prop-driven cell templates so a consumer could say "this column is a
        user" and get an avatar, a name and a subtitle without importing three other things. That one decision removed
        more duplication than any other component.
      </p>

      <h2 className="section">How it rolled out</h2>
      <p>
        A script updated every micro-frontend to the latest version of the package. Each developer ran it against their
        own instance, checked their app, and the team lead handled production. That kept the upgrade in the hands of the
        person who knew the app, which is why it worked, and it is also why the version number had to mean something:
        breaking changes had to be rare and real.
      </p>

      <h2 className="section">What this public version is</h2>
      <p>
        A generic rebuild, not a copy. Different name, different tokens, different component APIs, no code from the
        product, and nothing that belongs to my employer. What I carried over is the architecture and the decisions I
        would make again:
      </p>
      <ul className="notes">
        <li>Tokens as the single source of truth, with the CSS and the types generated from the same file.</li>
        <li>A package boundary between tokens and components, so a consumer cannot reach into a ramp step by accident.</li>
        <li>Accessibility behaviour inside the component, not in a wrapper or a guideline nobody reads.</li>
        <li>Documentation that renders the real component, so it cannot describe a version that no longer exists.</li>
      </ul>

      <h2 className="section">What I would do differently</h2>
      <p>
        Two things. I would test keyboard behaviour from the first component instead of retrofitting it, because
        retrofitting a focus trap into a dialog that already has consumers is much worse than writing it correctly once.
        And I would have written the "when not to use this component" note on every page from the start. Half the
        duplication in the original system came from people using the component they knew instead of the one they
        needed, and that is a documentation problem.
      </p>

      <h2 className="section">Where this build stops</h2>
      <p>
        Fourteen components is a foundation, not a finished system. A combobox, a menu button and a data table with
        sorting are the next three, and the data table is the one I would do first because it is where every app I have
        worked on loses the most time. There is also no visual regression testing here yet, and no real screen reader
        pass. The accessibility page says the same thing, in the same words, so the claim and the gap stay honest.
      </p>

      <p className="muted" style={{ marginTop: 'var(--strand-space-32)', fontSize: 'var(--strand-text-size-14)' }}>
        Built by Mohamed Rafeeh Ibrahim. React, TypeScript, Vite, CSS Modules, Vitest. Free tooling and static hosting
        throughout.
      </p>
    </>
  );
}
