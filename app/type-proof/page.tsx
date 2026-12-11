export const metadata = { title: "Type proof — Manifest" };

const strings = ["1,084.50", "14 Mar 2027", "08:30", "3 of 8", "24 items", "0 1 4 6 8 9 3 5"];

export default function TypeProof() {
  return (
    <div className="pb-10">
      <h1 className="text-[24px] font-extrabold tracking-[-0.03em]">Numeral gate — Plus Jakarta Sans + IBM Plex Mono</h1>
      <p className="mt-2 max-w-[70ch] text-[13.5px] text-muted">
        Rendered at 1x on both grounds, 400 and 700, at the sizes this app uses: 12, 16, 21, 30 and 72px. Digits are read
        here, not in a specimen.
      </p>

      {[
        { theme: "light", label: "Light theme" },
        { theme: "dark", label: "Dark theme" },
      ].map((t) => (
        <section
          key={t.theme}
          data-theme={t.theme}
          className="mt-6 rounded-xl border border-line bg-bg p-4 text-ink"
          style={{ colorScheme: t.theme as "light" | "dark" }}
        >
          <h2 className="num mb-3 text-[10px] uppercase tracking-[0.16em] text-muted">{t.label}</h2>
          {[12, 16, 21, 30, 72].map((size) => (
            <div key={size} className="grid gap-1 border-t border-rule py-3 sm:grid-cols-2 sm:gap-6">
              <div>
                <p className="num text-[10px] text-muted">UI · {size}px</p>
                {[400, 700].map((w) => (
                  <p key={w} style={{ fontSize: size, fontWeight: w }} className="tnum leading-tight">
                    {strings.join("  ·  ")}
                  </p>
                ))}
              </div>
              <div>
                <p className="num text-[10px] text-muted">Mono figures · {size}px</p>
                {[400, 600].map((w) => (
                  <p key={w} style={{ fontSize: size, fontWeight: w }} className="num leading-tight">
                    {strings.join("  ·  ")}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
