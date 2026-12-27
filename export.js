// ODT это ZIP-архив с XML-файлами
function odtFiles(title, scenes, rows) {
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const p = (text, style = "Cell") => `<text:p text:style-name="${style}">${esc(text)}</text:p>`;
  const cell = (text, style) => `<table:table-cell table:style-name="Box">${p(text, style)}</table:table-cell>`;
  const tr = (values, style) => `<table:table-row table:style-name="Row">${values.map(v => cell(v, style)).join("")}</table:table-row>`;
  const columns = ["Check", "Prop", "Who", "Who", "Note"]
    .map(c => `<table:table-column table:style-name="${c}"/>`).join("");

  const body = scenes.map((scene, i) => {
    const own = rows.filter(r => r.scene_id === scene.id);
    const lines = own.map(row => {
      return tr(["☐", row.props.name, row.brings?.name ?? "—", row.takes?.name ?? "—",
        row.note]);
    }).join("");
    const heading = `<text:h text:style-name="Scene" text:outline-level="2">${i + 1}. ${esc(scene.title)}</text:h>`;
    return heading + (own.length
      ? `<table:table table:name="S${i + 1}" table:style-name="Table">${columns}<table:table-header-rows>${tr(["☐", "Реквизит", "Выносит", "Уносит", "Заметка"], "Head")}</table:table-header-rows>${lines}</table:table>`
      : p("Без реквизита"));
  }).join("");

  const ns = ["office", "style", "text", "table"].map(n => `xmlns:${n}="urn:oasis:names:tc:opendocument:xmlns:${n}:1.0"`).join(" ")
    + ' xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"';
  const para = (name, size, extra = "", props = "") =>
    `<style:style style:name="${name}" style:family="paragraph"><style:paragraph-properties ${props}/><style:text-properties style:font-name="Arial" fo:font-family="Arial" fo:font-size="${size}pt" ${extra}/></style:style>`;
  const col = (name, width) =>
    `<style:style style:name="${name}" style:family="table-column"><style:table-column-properties style:column-width="${width}cm"/></style:style>`;

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content ${ns} office:version="1.2"><office:automatic-styles>
${para("Title", 17, 'fo:font-weight="bold"', 'fo:margin-bottom="0.2cm"')}
${para("Scene", 14, 'fo:font-weight="bold"', 'fo:margin-top="0.4cm" fo:margin-bottom="0.15cm" fo:keep-with-next="always"')}
${para("Cell", 13)}${para("Head", 12, 'fo:font-weight="bold"')}
${col("Check", 0.9)}${col("Prop", 5)}${col("Who", 3.2)}${col("Note", 5.7)}
<style:style style:name="Table" style:family="table"><style:table-properties style:width="18cm" table:align="left"/></style:style>
<style:style style:name="Row" style:family="table-row"><style:table-row-properties fo:keep-together="always"/></style:style>
<style:style style:name="Box" style:family="table-cell"><style:table-cell-properties fo:border="0.5pt solid #000000" fo:padding="0.1cm"/></style:style>
</office:automatic-styles><office:body><office:text>
${p(title + ": реквизит по сценам", "Title")}${p("Дата экспорта: " + new Date().toLocaleDateString("ru-RU"))}${body}
</office:text></office:body></office:document-content>`;

  const styles = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles ${ns} office:version="1.2"><office:automatic-styles>
<style:page-layout style:name="A4"><style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" fo:margin="1.5cm"/></style:page-layout>
</office:automatic-styles><office:master-styles><style:master-page style:name="Standard" style:page-layout-name="A4"/></office:master-styles></office:document-styles>`;

  const entry = (path, type) => `<manifest:file-entry manifest:full-path="${path}" manifest:media-type="${type}"/>`;
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
${entry("/", "application/vnd.oasis.opendocument.text")}${entry("content.xml", "text/xml")}${entry("styles.xml", "text/xml")}
</manifest:manifest>`;

  // Файл mimetype обязательно первый в архиве
  return { mimetype: "application/vnd.oasis.opendocument.text", "content.xml": content, "styles.xml": styles, "META-INF/manifest.xml": manifest };
}

async function exportOdt(title, scenes, rows) {
  const zip = new JSZip();
  for (const [name, text] of Object.entries(odtFiles(title, scenes, rows)))
    zip.file(name, text, { compression: name === "mimetype" ? "STORE" : "DEFLATE", createFolders: false });
  const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.oasis.opendocument.text" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = title.replace(/[\\/:*?"<>|]/g, "_") + ".odt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
