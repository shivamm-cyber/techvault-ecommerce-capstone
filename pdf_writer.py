"""
=============================================================================
CAPSTONE PROJECT: INTELLIGENT COURIER ROUTE & PACKING OPTIMIZATION SYSTEM
Student Name: SHIVAM
Roll Number: 2501660042
Institution: School of Engineering & Technology, K.R. Mangalam University
=============================================================================
Module: pdf_writer.py
Pure-Python Professional PDF Generator Engine.
Implements PDF 1.4 specification without external third-party dependencies.
=============================================================================
"""

import zlib
from typing import List, Tuple, Dict, Optional


class SimplePDFCanvas:
    """A low-level drawing canvas for a single PDF page (A4 dimensions: 595.28 x 841.89 pt)."""
    def __init__(self, width: float = 595.28, height: float = 841.89):
        self.width = width
        self.height = height
        self.ops: List[str] = []

    def set_fill_color(self, r: float, g: float, b: float) -> None:
        self.ops.append(f"{r:.3f} {g:.3f} {b:.3f} rg")

    def set_stroke_color(self, r: float, g: float, b: float) -> None:
        self.ops.append(f"{r:.3f} {g:.3f} {b:.3f} RG")

    def set_line_width(self, w: float) -> None:
        self.ops.append(f"{w:.2f} w")

    def draw_rect(self, x: float, y: float, w: float, h: float, fill: bool = True, stroke: bool = False) -> None:
        self.ops.append(f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re")
        if fill and stroke:
            self.ops.append("B")
        elif fill:
            self.ops.append("f")
        elif stroke:
            self.ops.append("S")

    def draw_line(self, x1: float, y1: float, x2: float, y2: float) -> None:
        self.ops.append(f"{x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S")

    def draw_text(self, text: str, x: float, y: float, font: str = "/F1", size: float = 10,
                  r: float = 0.1, g: float = 0.1, b: float = 0.1) -> None:
        # Escape parenthesis and backslashes in PDF text string
        safe_text = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        self.set_fill_color(r, g, b)
        self.ops.append("BT")
        self.ops.append(f"{font} {size:.2f} Tf")
        self.ops.append(f"{x:.2f} {y:.2f} Td")
        self.ops.append(f"({safe_text}) Tj")
        self.ops.append("ET")

    def get_stream(self) -> bytes:
        raw = "\n".join(self.ops).encode("latin-1", errors="replace")
        return raw


class ProfessionalPDFDocument:
    """
    High-level document builder for multi-page technical reports.
    Provides layout engine with automatic pagination, headers, footers,
    tables, callouts, and code blocks.
    """
    def __init__(self, title: str, author: str, roll_no: str, subject: str = "Capstone Project"):
        self.title = title
        self.author = author
        self.roll_no = roll_no
        self.subject = subject
        self.pages: List[SimplePDFCanvas] = []
        self.page_width = 595.28
        self.page_height = 841.89
        self.margin_left = 45.0
        self.margin_right = 45.0
        self.margin_top = 45.0
        self.margin_bottom = 45.0
        self.printable_width = self.page_width - self.margin_left - self.margin_right

        # Start with first page
        self._new_page()

    def _new_page(self) -> None:
        canvas = SimplePDFCanvas(self.page_width, self.page_height)
        self.pages.append(canvas)
        self.cursor_y = self.page_height - self.margin_top

    def current_canvas(self) -> SimplePDFCanvas:
        return self.pages[-1]

    def check_space(self, required_height: float) -> None:
        """Forces a new page if remaining vertical height is insufficient."""
        if self.cursor_y - required_height < self.margin_bottom + 15:
            self._new_page()

    def add_page_break(self) -> None:
        self._new_page()

    def add_spacing(self, pts: float) -> None:
        self.cursor_y -= pts

    def add_h1(self, title: str) -> None:
        """Section Heading (H1) with professional banner background."""
        self.check_space(42)
        c = self.current_canvas()
        banner_height = 24
        y_box = self.cursor_y - banner_height

        # Navy blue accent banner
        c.set_fill_color(0.10, 0.22, 0.36)  # Deep Navy #1a385c
        c.draw_rect(self.margin_left, y_box, self.printable_width, banner_height, fill=True, stroke=False)

        # White bold title
        c.draw_text(title, self.margin_left + 8, y_box + 7, font="/F2", size=11, r=1.0, g=1.0, b=1.0)
        self.cursor_y = y_box - 10

    def add_h2(self, title: str) -> None:
        """Subsection Heading (H2) with underline accent."""
        self.check_space(32)
        c = self.current_canvas()
        y_text = self.cursor_y - 14
        c.draw_text(title, self.margin_left, y_text, font="/F2", size=11, r=0.12, g=0.28, b=0.48)
        c.set_stroke_color(0.20, 0.45, 0.70)
        c.set_line_width(1.0)
        c.draw_line(self.margin_left, y_text - 4, self.margin_left + self.printable_width, y_text - 4)
        self.cursor_y = y_text - 14

    def add_h3(self, title: str) -> None:
        """Sub-subsection Heading (H3)."""
        self.check_space(24)
        c = self.current_canvas()
        y_text = self.cursor_y - 12
        c.draw_text(title, self.margin_left, y_text, font="/F2", size=10, r=0.18, g=0.22, b=0.28)
        self.cursor_y = y_text - 8

    def add_paragraph(self, text: str, font: str = "/F1", size: float = 9.0,
                      leading: float = 12.0, r: float = 0.15, g: float = 0.15, b: float = 0.15) -> None:
        """Wraps text within printable margins and advances vertical cursor."""
        # Simple character-budget word wrap
        max_chars = int(self.printable_width / (size * 0.52))
        words = text.split(" ")
        lines = []
        cur_line = []
        cur_len = 0

        for w in words:
            if cur_len + len(w) + 1 <= max_chars:
                cur_line.append(w)
                cur_len += len(w) + 1
            else:
                if cur_line:
                    lines.append(" ".join(cur_line))
                cur_line = [w]
                cur_len = len(w)

        if cur_line:
            lines.append(" ".join(cur_line))

        for line in lines:
            self.check_space(leading)
            c = self.current_canvas()
            y_text = self.cursor_y - leading
            c.draw_text(line, self.margin_left, y_text, font=font, size=size, r=r, g=g, b=b)
            self.cursor_y = y_text

        self.cursor_y -= 4

    @staticmethod
    def _wrap_text(text: str, max_chars: int) -> List[str]:
        max_chars = max(10, max_chars)
        lines: List[str] = []
        for raw_para in str(text).split("\n"):
            words = raw_para.split(" ")
            cur_line: List[str] = []
            cur_len = 0
            for w in words:
                if cur_len + len(w) + (1 if cur_line else 0) <= max_chars:
                    cur_line.append(w)
                    cur_len += len(w) + (1 if len(cur_line) > 1 else 0)
                else:
                    if cur_line:
                        lines.append(" ".join(cur_line))
                    while len(w) > max_chars:
                        lines.append(w[:max_chars])
                        w = w[max_chars:]
                    cur_line = [w] if w else []
                    cur_len = len(w)
            if cur_line:
                lines.append(" ".join(cur_line))
            elif raw_para == "":
                lines.append("")
        return lines or [""]

    def add_callout(self, title: str, text: str) -> None:
        """Callout highlight box with auto-wrapped multi-line body and left accent border."""
        wrapped = self._wrap_text(text, int((self.printable_width - 24) / (8.5 * 0.50)))
        line_h = 11.5
        box_height = 24.0 + len(wrapped) * line_h
        self.check_space(box_height + 10)
        c = self.current_canvas()
        y_box = self.cursor_y - box_height

        # Light blue background
        c.set_fill_color(0.94, 0.96, 0.98)
        c.draw_rect(self.margin_left, y_box, self.printable_width, box_height, fill=True, stroke=False)

        # Left vertical accent bar
        c.set_fill_color(0.12, 0.42, 0.75)
        c.draw_rect(self.margin_left, y_box, 4.0, box_height, fill=True, stroke=False)

        # Title and wrapped lines
        c.draw_text(title, self.margin_left + 12, self.cursor_y - 14, font="/F2", size=9.5, r=0.10, g=0.30, b=0.60)
        y_line = self.cursor_y - 27
        for line in wrapped:
            c.draw_text(line, self.margin_left + 12, y_line, font="/F1", size=8.5, r=0.20, g=0.25, b=0.30)
            y_line -= line_h
        self.cursor_y = y_box - 8

    def add_table(self, headers: List[str], rows: List[List[str]], col_widths: List[float]) -> None:
        """Renders professional grid table with automatic multi-line cell wrapping."""
        hdr_height = 17.0
        line_h = 10.2
        self.check_space(hdr_height + 24)

        c = self.current_canvas()
        y_curr = self.cursor_y - hdr_height

        # Header background
        c.set_fill_color(0.15, 0.25, 0.38)
        c.draw_rect(self.margin_left, y_curr, self.printable_width, hdr_height, fill=True, stroke=False)

        # Header text
        x_curr = self.margin_left
        for h, w in zip(headers, col_widths):
            c.draw_text(h, x_curr + 4, y_curr + 5, font="/F2", size=8.0, r=1.0, g=1.0, b=1.0)
            x_curr += w

        # Rows
        for r_idx, row in enumerate(rows):
            wrapped_cells = [
                self._wrap_text(str(cell_text), int((w - 8) / 4.2))
                for cell_text, w in zip(row, col_widths)
            ]
            max_lines = max(len(lines) for lines in wrapped_cells)
            row_h = max(16.0, max_lines * line_h + 6.0)

            if y_curr - row_h < self.margin_bottom + 15:
                self._new_page()
                c = self.current_canvas()
                y_curr = self.page_height - self.margin_top - hdr_height
                c.set_fill_color(0.15, 0.25, 0.38)
                c.draw_rect(self.margin_left, y_curr, self.printable_width, hdr_height, fill=True, stroke=False)
                x_hdr = self.margin_left
                for h, w in zip(headers, col_widths):
                    c.draw_text(h, x_hdr + 4, y_curr + 5, font="/F2", size=8.0, r=1.0, g=1.0, b=1.0)
                    x_hdr += w

            y_row_bottom = y_curr - row_h

            # Alternate row background
            if r_idx % 2 == 1:
                c.set_fill_color(0.96, 0.97, 0.98)
                c.draw_rect(self.margin_left, y_row_bottom, self.printable_width, row_h, fill=True, stroke=False)

            # Row border line
            c.set_stroke_color(0.85, 0.88, 0.90)
            c.set_line_width(0.5)
            c.draw_line(self.margin_left, y_row_bottom, self.margin_left + self.printable_width, y_row_bottom)

            # Wrapped cell text
            x_curr = self.margin_left
            for cell_lines, w in zip(wrapped_cells, col_widths):
                y_txt = y_curr - 11.0
                for cline in cell_lines:
                    c.draw_text(cline, x_curr + 4, y_txt, font="/F1", size=7.8, r=0.15, g=0.15, b=0.15)
                    y_txt -= line_h
                x_curr += w

            y_curr = y_row_bottom

        self.cursor_y = y_curr - 8

    def add_code_block(self, code_lines: List[str]) -> None:
        """Renders monospace code block with dark subtle border and background."""
        line_height = 11.0
        block_height = len(code_lines) * line_height + 10
        self.check_space(min(block_height, 70))

        c = self.current_canvas()
        y_box = self.cursor_y - block_height

        c.set_fill_color(0.97, 0.98, 0.99)
        c.set_stroke_color(0.80, 0.84, 0.88)
        c.set_line_width(0.7)
        c.draw_rect(self.margin_left, y_box, self.printable_width, block_height, fill=True, stroke=True)

        y_text = self.cursor_y - 12
        for line in code_lines:
            if y_text < y_box + 4:
                break
            c.draw_text(line, self.margin_left + 8, y_text, font="/F4", size=7.5, r=0.10, g=0.15, b=0.25)
            y_text -= line_height

        self.cursor_y = y_box - 8

    def compile(self) -> bytes:
        """
        Compiles all pages into a fully standard-compliant PDF 1.4 binary.
        Injects running headers, footers, page numbers, font dictionaries, and cross-reference tables.
        """
        num_pages = len(self.pages)

        # Decorate each page with Header & Footer
        for p_idx, page in enumerate(self.pages, 1):
            # Running Header (pages 2 onwards)
            if p_idx > 1:
                page.set_stroke_color(0.80, 0.85, 0.90)
                page.set_line_width(0.5)
                page.draw_line(self.margin_left, self.page_height - 35, self.page_width - self.margin_right, self.page_height - 35)
                page.draw_text(self.title.upper(),
                               self.margin_left, self.page_height - 30, font="/F3", size=7.5, r=0.45, g=0.50, b=0.55)
                page.draw_text("K.R. MANGALAM UNIVERSITY",
                               self.page_width - self.margin_right - 110, self.page_height - 30, font="/F2", size=7.5, r=0.35, g=0.45, b=0.60)

            # Running Footer
            page.set_stroke_color(0.80, 0.85, 0.90)
            page.set_line_width(0.5)
            page.draw_line(self.margin_left, 35, self.page_width - self.margin_right, 35)
            page.draw_text(f"Student: {self.author}  |  Roll No: {self.roll_no}  |  {self.subject}",
                           self.margin_left, 24, font="/F1", size=7.5, r=0.45, g=0.50, b=0.55)
            page.draw_text(f"Page {p_idx} of {num_pages}",
                           self.page_width - self.margin_right - 50, 24, font="/F2", size=8.0, r=0.20, g=0.35, b=0.55)

        # PDF Object Generation
        objects: List[bytes] = []

        # Obj 1: Catalog
        catalog_obj = b"<< /Type /Catalog /Pages 2 0 R >>"
        objects.append(catalog_obj)

        # Obj 2: Pages container (placeholder, will be updated)
        # We'll build page obj ids
        page_obj_ids = [3 + i * 2 for i in range(num_pages)]
        kids_str = " ".join(f"{pid} 0 R" for pid in page_obj_ids)
        pages_obj = f"<< /Type /Pages /Kids [ {kids_str} ] /Count {num_pages} >>".encode("ascii")
        objects.append(pages_obj)

        # Fonts (Obj 3 to 7)
        # We will put fonts at end of objects or define shared resources
        font_obj_start = 2 + num_pages * 2 + 1
        font_f1 = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
        font_f2 = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
        font_f3 = b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>"
        font_f4 = b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>"
        font_f5 = b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>"

        # Build Page and Content objects
        for i, page in enumerate(self.pages):
            content_id = 3 + i * 2 + 1
            raw_stream = page.get_stream()
            compressed = zlib.compress(raw_stream)

            # Page Object
            page_dict = (
                f"<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 {self.page_width:.2f} {self.page_height:.2f} ] "
                f"/Contents {content_id} 0 R "
                f"/Resources << /Font << "
                f"/F1 {font_obj_start} 0 R "
                f"/F2 {font_obj_start+1} 0 R "
                f"/F3 {font_obj_start+2} 0 R "
                f"/F4 {font_obj_start+3} 0 R "
                f"/F5 {font_obj_start+4} 0 R >> >> >>"
            ).encode("ascii")
            objects.append(page_dict)

            # Contents Stream Object
            stream_obj = (
                f"<< /Length {len(compressed)} /Filter /FlateDecode >>\nstream\n".encode("ascii")
                + compressed
                + b"\nendstream"
            )
            objects.append(stream_obj)

        # Append Font objects
        objects.append(font_f1)
        objects.append(font_f2)
        objects.append(font_f3)
        objects.append(font_f4)
        objects.append(font_f5)

        # Write PDF binary stream
        out = bytearray()
        out.extend(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")

        offsets = [0]
        for idx, obj in enumerate(objects, 1):
            offsets.append(len(out))
            out.extend(f"{idx} 0 obj\n".encode("ascii"))
            out.extend(obj)
            out.extend(b"\nendobj\n")

        # XRef table
        xref_offset = len(out)
        out.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
        out.extend(b"0000000000 65535 f \n")
        for off in offsets[1:]:
            out.extend(f"{off:010d} 00000 n \n".encode("ascii"))

        # Trailer
        trailer = (
            f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
            f"startxref\n{xref_offset}\n%%EOF\n"
        ).encode("ascii")
        out.extend(trailer)

        return bytes(out)
