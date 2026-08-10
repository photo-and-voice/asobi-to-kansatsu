export default async (request: Request, context: any) => {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug");
  const res = await context.next();
  if (!slug) return res;

  const SB = "https://wjjpuaqamdoffwxiaeok.supabase.co";
  const KEY = "sb_publishable_WOglL0dE9_3ZBSLIr9eXmQ_5MSoCzBs";

  try {
    const r = await fetch(
      `${SB}/rest/v1/asobi_fields?slug=eq.${encodeURIComponent(slug)}&select=title,name,intro,cover_public_id,cover_crop_h`,
      { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } }
    );
    const rows = await r.json();
    const f = rows && rows[0];
    if (!f || !f.cover_public_id) return res;

    const C = "https://res.cloudinary.com/fpnote/image/upload/";
    const c = f.cover_crop_h;
    const img = (c && c.w > 0)
      ? `${C}c_crop,x_${c.x},y_${c.y},w_${c.w},h_${c.h}/w_1200,h_630,c_fill,q_auto,f_jpg/${f.cover_public_id}`
      : `${C}c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/${f.cover_public_id}`;

    const esc = (s: string) => String(s || "").replace(/[&<>"]/g,
      m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m] as string));
    const title = esc(f.title || f.name || "") + "｜遊びと観察";
    const desc = esc(String(f.intro || "").split("\n").find(Boolean) || "").slice(0, 90);

    let html = await res.text();
    html = html
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*(">)/, `$1${title}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(">)/, `$1${desc}$2`)
      .replace(/(<meta name="description" content=")[^"]*(">)/, `$1${desc}$2`)
      .replace(/(<meta property="og:image" content=")[^"]*(">)/, `$1${img}$2`);

    return new Response(html, res);
  } catch (_e) {
    return res;
  }
};
