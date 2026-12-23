"""Convert ../SIDC_แบบเสนอแนวคิด.html (written by build.py) into a Word file in Thai report style.

Layout follows the advisor's sample: TH Sarabun New 16 pt, Thai distributed alignment,
first-line indent, numbered headings with a tab, page number top right from page 2,
"ตารางที่" captions above tables and "ภาพที่" captions below figures.
Needs python-docx. Usage: python to_docx.py
"""
import base64
import io
import os
import re
from html.parser import HTMLParser

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "SIDC_แบบเสนอแนวคิด.html")
OUT = os.path.join(HERE, "..", "SIDC_แบบเสนอแนวคิด.docx")

FONT = "TH Sarabun New"
BODY_PT, TABLE_PT, TITLE_PT = 16, 14, 18
INDENT = Cm(1.27)
PAGE_W, LEFT, RIGHT, TOP, BOTTOM = Cm(21.0), Cm(3.81), Cm(2.54), Cm(3.81), Cm(2.54)
TEXT_W = PAGE_W - LEFT - RIGHT

# captions for the tables after the summary table, in document order
TABLE_CAPTIONS = [
    None,
    "ขั้นตอนการดำเนินงานและประโยชน์ที่ได้รับ",
    "ผลที่คาดหวังและตัวชี้วัดที่เสนอ",
    "ความสามารถของระบบสาธิตจำแนกตามขั้นตอน",
    "งบประมาณเบื้องต้น 6 เดือน",
]


# ---------- low-level helpers ----------
def set_run_font(run, size=BODY_PT, bold=None):
    run.font.name = FONT
    run.font.size = Pt(size)
    rpr = run._element.get_or_add_rPr()
    fonts = rpr.find(qn("w:rFonts"))
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(k), FONT)
    szcs = OxmlElement("w:szCs")
    szcs.set(qn("w:val"), str(int(size * 2)))
    rpr.append(szcs)
    lang = OxmlElement("w:lang")
    lang.set(qn("w:val"), "th-TH")
    lang.set(qn("w:eastAsia"), "th-TH")
    lang.set(qn("w:bidi"), "th-TH")
    rpr.append(lang)
    if bold is not None:
        run.bold = bold
        bcs = OxmlElement("w:bCs")
        if not bold:
            bcs.set(qn("w:val"), "0")
        rpr.append(bcs)


def thai_justify(par):
    ppr = par._p.get_or_add_pPr()
    jc = ppr.find(qn("w:jc"))
    if jc is None:
        jc = OxmlElement("w:jc")
        ppr.append(jc)
    jc.set(qn("w:val"), "thaiDistribute")


def fmt(par, before=0, after=0, keep=False, align=None, indent_first=None, left=None, hanging=None):
    pf = par.paragraph_format
    pf.space_before, pf.space_after = Pt(before), Pt(after)
    pf.line_spacing = 1.0
    pf.keep_with_next = keep
    pf.widow_control = True
    if left is not None:
        pf.left_indent = left
    if indent_first is not None:
        pf.first_line_indent = indent_first
    if hanging is not None:
        pf.first_line_indent = -hanging
    if align == "thai":
        thai_justify(par)
    elif align is not None:
        par.alignment = align


THAI = re.compile(r"[\u0E00-\u0E7F]")


def thai_breaks(text):
    """Insert zero-width spaces between Thai words so Word can wrap lines at word boundaries."""
    if not THAI.search(text):
        return text
    from pythainlp.tokenize import word_tokenize
    toks = word_tokenize(text, engine="newmm", keep_whitespace=True)
    out = []
    for i, tok in enumerate(toks):
        if i and THAI.search(tok[:1]) and THAI.search(toks[i - 1][-1:]):
            out.append("\u200b")
        out.append(tok)
    text = "".join(out)
    # compounds the tokenizer splits but that must not wrap across lines
    for w in KEEP_WORDS:
        text = re.sub("\u200b?".join(map(re.escape, w)), w, text)
    # keep numbers with their units, prefixes with their numbers, and citations with the text before
    text = re.sub(r"(\d) (?=แห่ง|ตัน|คน|จุด|เมตร|กิโลเมตร|มิลลิ|ครัวเรือน|วัน|ล้าน|โรงงาน|เท่า|มกราคม|กันยายน|ตุลาคม|พฤศจิกายน)", "\\1\u00a0", text)
    text = re.sub(r"(ร้อยละ|พ\.ศ\.|วันที่|ประเภท|จำนวน|ปี|รัศมี|ภายใน|เท่ากับ|หน้า) (?=\d)", "\\1\u00a0", text)
    text = re.sub(r" (\[\d+\])", "\u00a0\\1", text)
    text = re.sub(r"(\d)–(?=\d)", "\\1\u2011", text)  # number ranges: Word non-breaking hyphen (see add_runs)
    return text


KEEP_WORDS = ["เทกอง", "เส้นทางน้ำ", "เส้นทาง", "น้ำชะมูลฝอย", "น้ำชะกาก", "ฝังกลบ", "บดอัด", "ระยะลดทอน", "สหสัมพันธ์", "ปลายน้ำ", "ต้นน้ำ",
              "เอกซ์โพเนนเชียล", "ปิโตรเลียมไฮโดรคาร์บอน", "คันดิน", "กองกาก", "แตงโม", "ตะวันตกเฉียงใต้", "กบินทร์บุรี", "ศรีมหาโพธิ", "ศรีมโหสถ", "ปราจีนบุรี", "ฉะเชิงเทรา", "หัวหว้า", "กรมแผนที่ทหาร", "กรมทรัพยากรน้ำบาดาล"]


def add_runs(par, segments, size=BODY_PT):
    """segments: list of (text, bold, is_break)."""
    for text, bold, brk in segments:
        if brk:
            par.add_run().add_break(WD_BREAK.LINE)
            continue
        if text:
            # U+2011 marks a range dash; write it as Word's own non-breaking hyphen so the range
            # never wraps and the glyph still comes from TH Sarabun
            for k, piece in enumerate(thai_breaks(text).split("\u2011")):
                if k:
                    run = par.add_run()
                    set_run_font(run, size, bold)
                    run._r.append(OxmlElement("w:noBreakHyphen"))
                if piece:
                    set_run_font(par.add_run(piece), size, bold)


def cell_margins(table, top=15, bottom=15, left=80, right=80):
    tblpr = table._tbl.tblPr
    mar = OxmlElement("w:tblCellMar")
    for side, v in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        e = OxmlElement(f"w:{side}")
        e.set(qn("w:w"), str(v))
        e.set(qn("w:type"), "dxa")
        mar.append(e)
    tblpr.append(mar)


def no_borders(table):
    tblpr = table._tbl.tblPr
    b = OxmlElement("w:tblBorders")
    for side in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement(f"w:{side}")
        e.set(qn("w:val"), "nil")
        b.append(e)
    tblpr.append(b)


def row_flags(row, header=False):
    trpr = row._tr.get_or_add_trPr()
    cs = OxmlElement("w:cantSplit")
    trpr.append(cs)
    if header:
        th = OxmlElement("w:tblHeader")
        trpr.append(th)


def shade(cell, color="E7E6E6"):
    tcpr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear")
    sh.set(qn("w:color"), "auto")
    sh.set(qn("w:fill"), color)
    tcpr.append(sh)


def page_field(par):
    run = par.add_run()
    set_run_font(run)
    for tag, attr in (("w:fldChar", {"w:fldCharType": "begin"}), ("w:instrText", None), ("w:fldChar", {"w:fldCharType": "end"})):
        e = OxmlElement(tag)
        if attr:
            for k, v in attr.items():
                e.set(qn(k), v)
        else:
            e.set(qn("xml:space"), "preserve")
            e.text = "PAGE"
        run._r.append(e)


# ---------- HTML parsing into a simple block list ----------
class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks, self.stack = [], []
        self.cur = None          # current text block
        self.table = None        # current table: {"widths", "rows"}
        self.row = None
        self.cell = None
        self.in_head = False
        self.grid = None         # list of figures in a g2/g3 div
        self.fig = None
        self.list_kind = None

    def _seg(self, text, bold=False, brk=False):
        target = self.cell if self.cell is not None else (self.fig["cap"] if self.fig is not None and self.fig.get("in_cap") else self.cur)
        if target is None:
            return
        target.append((text, bold, brk))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class", "")
        self.stack.append(tag)
        if tag in ("h1", "h2", "h3", "p") and self.cell is None and not (self.fig and self.fig.get("in_cap")):
            self.cur = []
            self.block = {"type": tag, "class": cls, "segs": self.cur, "style": a.get("style", "")}
        elif tag == "li":
            self.cur = []
            self.item_no += 1
            self.block = {"type": "li", "kind": self.list_kind, "no": self.item_no, "segs": self.cur}
        elif tag in ("ul", "ol"):
            self.list_kind = "num" if cls == "num" else tag  # num = numbered body list, ol = references
            self.item_no = 0
        elif tag == "table":
            self.table = {"widths": [], "rows": []}
        elif tag == "col" and self.table is not None:
            m = re.search(r"width:(\d+)%", a.get("style", ""))
            self.table["widths"].append(int(m.group(1)) if m else None)
        elif tag == "thead":
            self.in_head = True
        elif tag == "tr" and self.table is not None:
            self.row = {"head": False, "cells": []}
        elif tag in ("td", "th") and self.row is not None:
            self.cell = []
            if tag == "th":
                self.row["head"] = True
        elif tag == "br":
            self._seg("", brk=True)
        elif tag == "b":
            self.bold = True
        elif tag == "div" and cls in ("g2", "g3"):
            self.grid = {"type": "grid", "cols": 2 if cls == "g2" else 3, "figs": []}
        elif tag == "figure":
            self.fig = {"img": None, "cap": [], "wide": "wide" in cls}
        elif tag == "img" and self.fig is not None:
            self.fig["img"] = a.get("src")
            self.fig["style"] = a.get("style", "")
        elif tag == "figcaption" and self.fig is not None:
            self.fig["in_cap"] = True

    def handle_endtag(self, tag):
        if self.stack:
            self.stack.pop()
        if tag in ("h1", "h2", "h3", "p") and self.cell is None and self.cur is not None and not (self.fig and self.fig.get("in_cap")):
            self.blocks.append(self.block)
            self.cur = None
        elif tag == "li":
            self.blocks.append(self.block)
            self.cur = None
        elif tag in ("ul", "ol"):
            self.list_kind = None
        elif tag in ("td", "th") and self.row is not None:
            self.row["cells"].append(self.cell)
            self.cell = None
        elif tag == "tr" and self.row is not None:
            self.row["head"] = self.row["head"] or self.in_head
            self.table["rows"].append(self.row)
            self.row = None
        elif tag == "thead":
            self.in_head = False
        elif tag == "table" and self.table is not None:
            self.blocks.append({"type": "table", **self.table})
            self.table = None
        elif tag == "figcaption" and self.fig is not None:
            self.fig["in_cap"] = False
        elif tag == "figure" and self.fig is not None:
            if self.grid is not None:
                self.grid["figs"].append(self.fig)
            else:
                self.blocks.append({"type": "figure", **self.fig})
            self.fig = None
        elif tag == "div" and self.grid is not None and self.fig is None:
            self.blocks.append(self.grid)
            self.grid = None

    def handle_data(self, data):
        text = re.sub(r"\s+", " ", data)
        if not text.strip() and text != " ":
            return
        bold = "b" in self.stack or "th" in self.stack
        self._seg(text, bold)


def clean(segs):
    out = []
    for t, b, brk in segs:
        if brk:
            out.append((t, b, brk))
            continue
        out.append((t.replace(" ", " "), b, brk))
    # trim leading/trailing spaces of the whole segment list
    while out and not out[0][2] and not out[0][0].strip():
        out.pop(0)
    while out and not out[-1][2] and not out[-1][0].strip():
        out.pop()
    if out and not out[0][2]:
        out[0] = (out[0][0].lstrip(), out[0][1], False)
    if out and not out[-1][2]:
        out[-1] = (out[-1][0].rstrip(), out[-1][1], False)
    return out


def plain(segs):
    return "".join(t for t, _, brk in segs if not brk)


def image_stream(src):
    return io.BytesIO(base64.b64decode(src.split(",", 1)[1]))


def crop_tall(stream, ratio=1.05):
    """Keep the top of tall phone screenshots so the appendix fits the 10-page limit."""
    from PIL import Image
    im = Image.open(stream)
    w, h = im.size
    if h <= w * ratio:
        stream.seek(0)
        return stream
    out = io.BytesIO()
    im.crop((0, 0, w, int(w * ratio))).convert("RGB").save(out, "JPEG", quality=88)
    out.seek(0)
    return out


# ---------- document assembly ----------
def build():
    html = open(SRC, encoding="utf-8").read()
    body = html.split("<body>", 1)[1]
    p = Parser()
    p.feed(body)

    doc = Document()
    st = doc.styles["Normal"]
    st.font.name = FONT
    st.font.size = Pt(BODY_PT)
    rpr = st.element.get_or_add_rPr()
    fonts = rpr.find(qn("w:rFonts"))
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.insert(0, fonts)
    for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(k), FONT)
    szcs = OxmlElement("w:szCs")
    szcs.set(qn("w:val"), str(BODY_PT * 2))
    rpr.append(szcs)
    lang = OxmlElement("w:lang")
    lang.set(qn("w:bidi"), "th-TH")
    rpr.append(lang)

    sec = doc.sections[0]
    sec.page_width, sec.page_height = PAGE_W, Cm(29.7)
    sec.left_margin, sec.right_margin, sec.top_margin, sec.bottom_margin = LEFT, RIGHT, TOP, BOTTOM
    sec.header_distance = Cm(1.9)
    sec.different_first_page_header_footer = True
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    page_field(hp)

    table_no = 0
    gap_next = False
    for blk in p.blocks:
        t = blk["type"]
        n_before = len(doc.paragraphs)
        if t == "h1":
            par = doc.add_paragraph()
            fmt(par, after=12, align=WD_ALIGN_PARAGRAPH.CENTER, keep=True)
            add_runs(par, [(plain(clean(blk["segs"])), True, False)], TITLE_PT)
        elif t == "h2":
            par = doc.add_paragraph()
            text = plain(clean(blk["segs"]))
            newpage = "new" in blk["class"]
            fmt(par, before=0 if newpage else 8, after=3, keep=True)
            if newpage:
                par.paragraph_format.page_break_before = True
            m = re.match(r"^(\d+\.)\s+(.*)$", text)
            if m:
                add_runs(par, [(m.group(1) + " " + m.group(2), True, False)])
            else:
                add_runs(par, [(text, True, False)])
        elif t == "h3":
            par = doc.add_paragraph()
            fmt(par, before=3, after=0, keep=True)
            text = plain(clean(blk["segs"]))
            m = re.match(r"^(\d+\.\d+)\s+(.*)$", text)
            if m:
                text = m.group(1) + " " + m.group(2)
                par.paragraph_format.left_indent = INDENT
                par.paragraph_format.first_line_indent = -INDENT
            else:
                par.paragraph_format.left_indent = INDENT
            add_runs(par, [(text, True, False)])
        elif t == "p":
            segs = clean(blk["segs"])
            if not segs:
                continue
            par = doc.add_paragraph()
            if blk["class"] == "eq":
                fmt(par, before=3, after=3, align=WD_ALIGN_PARAGRAPH.CENTER, keep=True)
                add_runs(par, segs)
            elif blk["class"] == "note":
                fmt(par, before=3, after=3, align="thai", indent_first=INDENT)
                add_runs(par, [("หมายเหตุ ", True, False)] + segs)
            else:
                # a lead-in line ("... ได้แก่") stays with its numbered list
                fmt(par, align="thai", indent_first=INDENT, keep=plain(segs).endswith("ได้แก่"))
                add_runs(par, segs)
        elif t == "li":
            segs = clean(blk["segs"])
            par = doc.add_paragraph()
            if blk["kind"] == "ol":
                # reference list: number + hanging indent
                n = sum(1 for b in p.blocks[: p.blocks.index(blk)] if b["type"] == "li" and b["kind"] == "ol") + 1
                fmt(par, align=WD_ALIGN_PARAGRAPH.LEFT, left=Cm(1.0), hanging=Cm(1.0))
                par.paragraph_format.tab_stops.add_tab_stop(Cm(1.0))
                add_runs(par, [(f"[{n}]\t", False, False)] + segs, TABLE_PT)
            else:
                fmt(par, align="thai", left=INDENT + Cm(0.63), hanging=Cm(0.63))
                par.paragraph_format.tab_stops.add_tab_stop(INDENT + Cm(0.63))
                mark = f"{blk['no']}." if blk["kind"] == "num" else "•"
                add_runs(par, [(f"{mark}\t", False, False)] + segs)
        elif t == "table":
            cap = TABLE_CAPTIONS[table_no] if table_no < len(TABLE_CAPTIONS) else None
            if cap:
                par = doc.add_paragraph()
                fmt(par, before=6, after=3, keep=True)
                add_runs(par, [(f"ตารางที่ {table_no} ", True, False), (cap, False, False)])
            ncol = max(len(r["cells"]) for r in blk["rows"])
            tbl = doc.add_table(rows=0, cols=ncol)
            tbl.style = "Table Grid"
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            tbl.autofit = False
            cell_margins(tbl)
            widths = blk["widths"] or [100 // ncol] * ncol
            for r in blk["rows"]:
                row = tbl.add_row()
                row_flags(row, header=r["head"] and table_no > 0)
                for j, c in enumerate(r["cells"]):
                    cell = row.cells[j]
                    cell.width = int(TEXT_W * widths[j] / 100)
                    segs = clean(c)
                    first_col_label = table_no == 0 and j == 0
                    if r["head"]:
                        align = WD_ALIGN_PARAGRAPH.CENTER
                        segs = [(s[0], True, s[2]) for s in segs]
                        shade(cell)
                    elif table_no == 0 and j == 1:
                        align = "thai"
                    else:
                        align = WD_ALIGN_PARAGRAPH.LEFT
                    if first_col_label:
                        segs = [(s[0], True, s[2]) for s in segs]
                    lines, curl = [], []
                    for sg in segs:
                        if sg[2]:
                            lines.append(curl)
                            curl = []
                        else:
                            curl.append(sg)
                    lines.append(curl)
                    for k, line in enumerate(lines):
                        cpar = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
                        fmt(cpar, align=align if len(lines) == 1 else WD_ALIGN_PARAGRAPH.LEFT)
                        add_runs(cpar, clean(line), TABLE_PT)
            # fix grid column widths too
            for j, col in enumerate(tbl.columns):
                col.width = int(TEXT_W * widths[j] / 100)
            # small tables (little text) stay on one page; text-heavy ones keep only the header with the
            # first row and continue between rows, so pages do not end half empty
            small = sum(len(plain(c)) for r in blk["rows"] for c in r["cells"]) < 450
            if table_no > 0:
                for row in tbl.rows[:-1] if small else tbl.rows[:1]:
                    for cell in row.cells:
                        for cp in cell.paragraphs:
                            cp.paragraph_format.keep_with_next = True
            gap_next = True
            table_no += 1
        elif t == "figure":
            par = doc.add_paragraph()
            fmt(par, before=6, keep=True, align=WD_ALIGN_PARAGRAPH.CENTER)
            par.add_run().add_picture(image_stream(blk["img"]), width=Cm(12))
            cap = clean(blk["cap"])
            cpar = doc.add_paragraph()
            fmt(cpar, after=6, align=WD_ALIGN_PARAGRAPH.CENTER)
            add_caption(cpar, cap)
        elif t == "grid":
            cols = blk["cols"]
            figs = blk["figs"]
            tbl = doc.add_table(rows=2, cols=cols)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            no_borders(tbl)
            w = int(TEXT_W / cols)
            img_w = Cm(7.0) if cols == 2 else Cm(4.5)
            for j, f in enumerate(figs):
                c_img, c_cap = tbl.cell(0, j), tbl.cell(1, j)
                c_img.width = c_cap.width = w
                ip = c_img.paragraphs[0]
                fmt(ip, align=WD_ALIGN_PARAGRAPH.CENTER, keep=True)
                ip.add_run().add_picture(crop_tall(image_stream(f["img"])), width=img_w)
                cp = c_cap.paragraphs[0]
                fmt(cp, after=4, align=WD_ALIGN_PARAGRAPH.CENTER)
                add_caption(cp, clean(f["cap"]), TABLE_PT)
            for r in tbl.rows:
                row_flags(r)
        if t != "table" and gap_next and len(doc.paragraphs) > n_before:
            pf = doc.paragraphs[n_before].paragraph_format
            pf.space_before = max(pf.space_before or Pt(0), Pt(6))
            gap_next = False
    cp = doc.core_properties  # replace python-docx's default "author"/"comments" stamp
    cp.title = "เว็บแอปพลิเคชันแผนที่อัจฉริยะเพื่อประเมินและเฝ้าระวังความเสี่ยงต่อแหล่งน้ำและชุมชนจากสถานที่กำจัดขยะในจังหวัดปราจีนบุรี"
    cp.author = cp.last_modified_by = "ทีมแตงโม แตงโม แตงโม"
    cp.comments = ""
    doc.save(OUT)
    print("wrote", OUT, "| tables:", table_no)


def add_caption(par, segs, size=BODY_PT):
    text = plain(segs)
    m = re.match(r"^(ภาพที่ \d+)\s+(.*)$", text)
    if m:
        add_runs(par, [(m.group(1) + " ", True, False), (m.group(2), False, False)], size)
    else:
        add_runs(par, segs, size)


if __name__ == "__main__":
    build()
