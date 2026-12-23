// What the emails look like. Plain tables and inline styles, because that is what mail apps support.

export type Letter = {
  subject: string;
  heading: string;
  paragraphs: string[];
  facts?: [string, string][];
  closing?: string;
  button?: { label: string; href: string };
};
type Frame = { site: string; unsubscribe?: string; postal?: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A greeting-safe first name. Anything that doesn't look like a name is dropped, so forms can't be used to send strangers a message. */
export function firstNameFrom(v?: string | null) {
  const w = (v ?? "").trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}\p{M}'’-]{1,30}$/u.test(w) ? w : "";
}

export function emailHtml(l: Letter, f: Frame) {
  const p = (t: string) => `<p style="margin:0 0 18px;font:17px/1.6 Georgia,'Times New Roman',serif;color:#3a3a33">${esc(t)}</p>`;
  const facts = l.facts?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;border-top:1px solid #d9c9a8">${l.facts
        .map(([k, v]) => `<tr><td valign="top" width="110" style="padding:11px 12px 11px 0;border-bottom:1px solid #d9c9a8;font:15px/1.5 Arial,sans-serif;color:#6b6555">${esc(k[0].toUpperCase() + k.slice(1))}</td><td style="padding:11px 0;border-bottom:1px solid #d9c9a8;font:16px/1.5 Georgia,serif;color:#1c1c17">${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
        .join("")}</table>`
    : "";
  const button = l.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 28px"><tr><td bgcolor="#1b3a2d" style="border-radius:2px"><a href="${esc(l.button.href)}" style="display:inline-block;padding:15px 28px;font:bold 16px Arial,sans-serif;color:#fbf8f0;text-decoration:none">${esc(l.button.label)}</a></td></tr></table>`
    : "";
  const foot = [
    "UNK'S by The Rich Unkle, Baltimore, Maryland",
    f.postal ? esc(f.postal) : "",
    f.unsubscribe ? `You asked for letters from Unkle at our website. <a href="${esc(f.unsubscribe)}" style="color:#4a4a40">Unsubscribe</a>` : "",
  ].filter(Boolean);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(l.subject)}</title></head>
<body style="margin:0;padding:0;background:#ece5d6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ece5d6"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px" bgcolor="#fbf8f0">
<tr><td bgcolor="#12281e" align="center" style="padding:30px"><a href="${f.site}" style="font:italic 34px Georgia,serif;color:#d9bd84;text-decoration:none"><img src="${f.site}/brand/unks-logo-gold.png" width="108" height="90" alt="UNK'S" style="display:block;border:0"></a></td></tr>
<tr><td style="padding:42px 36px 18px"><h1 style="margin:0 0 20px;font:normal 34px/1.15 Georgia,'Times New Roman',serif;color:#1b3a2d">${esc(l.heading)}</h1>
${l.paragraphs.map(p).join("")}${facts}${l.closing ? p(l.closing) : ""}${button}
<p style="margin:0 0 24px;font:italic 19px/1.4 Georgia,serif;color:#7a5a1e">Unkle</p></td></tr>
<tr><td style="padding:20px 36px 30px;border-top:1px solid #e2d8c2;font:13px/1.7 Arial,sans-serif;color:#5e5a4c">${foot.join("<br>")}</td></tr>
</table></td></tr></table></body></html>`;
}

export function emailText(l: Letter, f: Frame) {
  return [
    l.heading,
    ...l.paragraphs,
    ...(l.facts ? [l.facts.map(([k, v]) => `${k}: ${v}`).join("\n")] : []),
    l.closing,
    l.button && `${l.button.label}: ${l.button.href}`,
    "Unkle",
    ["UNK'S by The Rich Unkle, Baltimore, Maryland", f.postal, f.unsubscribe && `Unsubscribe: ${f.unsubscribe}`].filter(Boolean).join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}
