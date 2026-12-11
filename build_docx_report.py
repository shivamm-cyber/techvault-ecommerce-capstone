"""
=============================================================================
FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT - MERN STACK)
Student Name: SHIVAM | Roll Number: 2501660042
Institution: School of Engineering & Technology, K.R. Mangalam University
Course: Web Dev 3 - Major Capstone Project (10 Marks)
=============================================================================
Module: build_docx_report.py
Generates editable DOCX Project Documentation for SHIVAM:
SHIVAM_2501660042_FullStack_Capstone_Report.docx
=============================================================================
"""

import os
import html
import shutil
import zipfile

current_dir = os.path.dirname(os.path.abspath(__file__))
desktop_dir = os.path.dirname(current_dir)


def esc(t: str) -> str:
    return html.escape(str(t), quote=False)


def para(text: str, bold: bool = False, size: int = 21, color: str = "222222",
         before: int = 0, after: int = 120, align: str = "left", italic: bool = False) -> str:
    b_xml = "<w:b/>" if bold else ""
    i_xml = "<w:i/>" if italic else ""
    jc_xml = f'<w:jc w:val="{align}"/>' if align != "left" else ""
    return f"""
    <w:p>
      <w:pPr>{jc_xml}<w:spacing w:before="{before}" w:after="{after}" w:line="276" w:lineRule="auto"/></w:pPr>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>{b_xml}{i_xml}<w:sz w:val="{size}"/><w:color w:val="{color}"/></w:rPr>
        <w:t xml:space="preserve">{esc(text)}</w:t>
      </w:r>
    </w:p>"""


def heading(title: str) -> str:
    return f"""
    <w:p>
      <w:pPr>
        <w:spacing w:before="320" w:after="120"/>
        <w:pBdr><w:bottom w:val="single" w:sz="16" w:space="4" w:color="1B365D"/></w:pBdr>
      </w:pPr>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="26"/><w:color w:val="1B365D"/></w:rPr>
        <w:t>{esc(title)}</w:t>
      </w:r>
    </w:p>"""


def bullet(label: str, text: str) -> str:
    return f"""
    <w:p>
      <w:pPr><w:ind w:left="360"/><w:spacing w:before="0" w:after="80" w:line="276" w:lineRule="auto"/></w:pPr>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="21"/><w:color w:val="1B365D"/></w:rPr>
        <w:t xml:space="preserve">- {esc(label)}: </w:t>
      </w:r>
      <w:r>
        <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="21"/><w:color w:val="222222"/></w:rPr>
        <w:t xml:space="preserve">{esc(text)}</w:t>
      </w:r>
    </w:p>"""


def make_table(headers, rows, col_widths) -> str:
    grid_cols = "".join(f'<w:gridCol w:w="{w}"/>' for w in col_widths)
    tbl_rows = []

    hdr_cells = []
    for idx, h in enumerate(headers):
        hdr_cells.append(f"""
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="{col_widths[idx]}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="1B365D"/>
          </w:tcPr>
          <w:p>
            <w:pPr><w:spacing w:before="60" w:after="60"/></w:pPr>
            <w:r><w:rPr><w:b/><w:sz w:val="19"/><w:color w:val="FFFFFF"/></w:rPr><w:t>{esc(h)}</w:t></w:r>
          </w:p>
        </w:tc>""")
    tbl_rows.append(f"<w:tr>{''.join(hdr_cells)}</w:tr>")

    for r_i, row in enumerate(rows):
        fill = "F4F7FB" if r_i % 2 == 1 else "FFFFFF"
        cells = []
        for idx, val in enumerate(row):
            cells.append(f"""
            <w:tc>
              <w:tcPr>
                <w:tcW w:w="{col_widths[idx]}" w:type="dxa"/>
                <w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>
              </w:tcPr>
              <w:p>
                <w:pPr><w:spacing w:before="50" w:after="50"/></w:pPr>
                <w:r><w:rPr><w:sz w:val="18"/><w:color w:val="222222"/></w:rPr><w:t>{esc(val)}</w:t></w:r>
              </w:p>
            </w:tc>""")
        tbl_rows.append(f"<w:tr>{''.join(cells)}</w:tr>")

    return f"""
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="{sum(col_widths)}" w:type="dxa"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>{grid_cols}</w:tblGrid>
      {''.join(tbl_rows)}
    </w:tbl>
    <w:p><w:pPr><w:spacing w:before="0" w:after="100"/></w:pPr></w:p>"""


def build_fullstack_docx(output_path: str) -> None:
    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>"""

    root_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

    doc_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
</Relationships>"""

    styles = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        <w:sz w:val="21"/>
        <w:color w:val="222222"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:line="276" w:lineRule="auto" w:after="120"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
</w:styles>"""

    header = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="right"/><w:spacing w:after="0"/></w:pPr>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="17"/><w:color w:val="666666"/></w:rPr>
      <w:t>Web Dev 3 MERN Capstone: TechVault E-Commerce Platform | SHIVAM (2501660042)</w:t>
    </w:r>
  </w:p>
</w:hdr>"""

    footer = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs><w:spacing w:after="0"/></w:pPr>
    <w:r>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="17"/><w:color w:val="666666"/></w:rPr>
      <w:t>K.R. Mangalam University | Roll No: 2501660042</w:t>
    </w:r>
    <w:r>
      <w:tab/>
      <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="17"/><w:color w:val="666666"/></w:rPr>
      <w:t>Page </w:t>
    </w:r>
    <w:fldSimple w:instr="PAGE"/>
  </w:p>
</w:ftr>"""

    body = [
        para("K.R. MANGALAM UNIVERSITY", bold=True, size=28, color="1B365D", before=240, after=60, align="center"),
        para("SCHOOL OF ENGINEERING & TECHNOLOGY | BCA CYBER SECURITY | WEB DEV 3", italic=True, size=20, color="555555", after=240, align="center"),
        para("TECHVAULT: MERN STACK E-COMMERCE PLATFORM", bold=True, size=34, color="1B365D", before=60, after=120, align="center"),
        para("Major Capstone Project Documentation (Project Choice 03 - 10 Marks)", bold=True, size=22, color="2E5B88", after=240, align="center"),
        make_table(
            ["Submission Record", "Student & Project Details"],
            [
                ["Student Name", "SHIVAM"],
                ["University Roll Number", "2501660042"],
                ["Program / Course", "BCA Cyber Security | Web Dev 3 Capstone Project (10 Marks)"],
                ["Selected Project Domain", "Option 03 - E-Commerce Platform ('TechVault')"],
                ["Technology Stack", "MERN Stack (MongoDB + Mongoose, Express.js, React 18 + Vite, Node.js)"],
                ["GitHub Repository", "https://github.com/shivamm-cyber/techvault-ecommerce-capstone"],
                ["Demo Credentials", "Customer: shivam@techvault.io / customer123 | Admin: admin@techvault.io / admin123"],
            ],
            [2800, 6220],
        ),

        heading("1. Project Idea & Story"),
        para(
            "TechVault was conceived from a recurring problem experienced by computer science and cybersecurity students: "
            "reliable developer hardware, security auditing tools (such as network tap adapters, hardware security keys, and SDR receivers), "
            "IoT microcontrollers, and ergonomic mechanical accessories are fragmented across unverified third-party sellers with "
            "inconsistent stock visibility and poor order-tracking workflows."
        ),
        para(
            "The goal behind TechVault is to deliver a specialized, end-to-end digital marketplace tailored to engineers and "
            "security learners. Rather than building static storefront pages, the project simulates a real production commerce system: "
            "verified inventory counts stored cleanly in a document database, instant search and category discovery, persistent user carts "
            "and wishlists, a clearly marked academic payment sandbox, and a role-protected administrator control desk."
        ),

        heading("2. Tech Stack & System Architecture (MERN)"),
        bullet("MongoDB & Mongoose ODM", "Defines relational document schemas (User, Category, Product, Cart, Order) with embedded subdocuments for addresses, product variants, and customer reviews. A resilient dual connector in server/config/db.js uses MongoDB Atlas when MONGO_URI is configured and automatically falls back to a seeded atomic JSON document store (ecommerce_db.json) for zero-crash deployment."),
        bullet("Express.js & Node.js Backend", "Structured into clean MVC layers across server/config, server/models, server/middleware, server/controllers, server/routes, and server/utils exposing 26 REST API endpoints."),
        bullet("React 18 + Vite + Tailwind CSS Frontend", "Built as a modular Single Page Application under client/src/ featuring reusable components (Navbar, CartDrawer, CheckoutModal, OrderStepper, Toast), dedicated pages (Home, ProductDetail, Auth, Orders, Profile, AdminDashboard, NotFound), AuthContext state management, and a unified API client service."),
        bullet("Authentication & RBAC Security", "Passwords are never saved in plain text; bcryptjs hashes credentials with salt before storage. Stateless HS256 JWT tokens issued via jsonwebtoken protect private routes, while requireRole('admin') middleware enforces server-side administrative access control."),

        heading("3. Development Process & Engineering Milestones"),
        bullet("Phase 1 - Domain Selection & Requirement Mapping", "Selected Project 03 (E-Commerce Platform) from the Capstone Handbook and mapped every functional requirement, expected page, and 10-mark rubric criterion."),
        bullet("Phase 2 - Schema Modeling & REST Contract Design", "Designed Mongoose schemas for User, Category, Product, Cart, and Order entities along with 26 REST endpoints following consistent JSON error and status conventions."),
        bullet("Phase 3 - Express API, Security & Seed Data", "Implemented bcryptjs password hashing, JWT token verification, forgot/reset password handling, role middleware, and pre-seeded demo inventory and customer accounts."),
        bullet("Phase 4 - React 18 SPA & End-to-End Integration", "Built responsive Vite-bundled React pages wired to backend routes, including quick demo login switchers, slide-out Cart Drawer, Checkout Modal, and 4-stage Order Stepper."),
        bullet("Phase 5 - Automated Testing & Cloud Packaging", "Wrote a 12-case automated integration suite (test/api_test.js) and Render deployment blueprint (render.yaml), isolating secrets exclusively via .env and .gitignore."),

        heading("4. Core Features Implemented"),
        make_table(
            ["Rubric Module", "Weight", "Implemented Features & Capabilities"],
            [
                ["Authentication & Profiles", "1.5 Marks", "Customer Registration, Login, Password Reset, Profile Edit, Saved Addresses, Quick Demo Switcher, Admin RBAC."],
                ["Catalogue & Product Detail", "2.0 Marks", "Search bar, category chips, price/rating sorting, low-stock badges, variant selector, verified customer reviews."],
                ["Cart, Wishlist & Checkout", "3.0 Marks", "Database-synced cart & wishlist, quantity controls, delivery address selection, sandbox card flow, atomic stock deduction."],
                ["Order Management & Admin", "2.0 Marks", "Order history, 4-stage tracking stepper, order cancellation (with stock restore), Admin Product CRUD & revenue metrics."],
                ["UI/UX, Validation & Error Handling", "1.5 Marks", "Responsive Tailwind SPA, destructive delete confirmation dialog, NotFound 404 route, client/server input validation, toasts."],
            ],
            [2200, 1200, 5620],
        ),

        heading("5. Database Collections & REST API Overview"),
        para("Key Express API routes protected with centralized JSON error handling and HTTP status codes (200, 201, 400, 401, 403, 404):"),
        make_table(
            ["Method", "Endpoint", "Access", "Function"],
            [
                ["GET", "/api/health", "Public", "Reports online status, MERN stack, and active database mode"],
                ["POST / POST", "/api/auth/register | /api/auth/login", "Public", "Account signup with bcrypt hash and JWT sign-in"],
                ["POST / PUT", "/api/auth/reset-password | /api/auth/profile", "Public / Auth", "Password recovery and profile/address management"],
                ["GET", "/api/products | /api/products/:id", "Public", "Filtered product listing and product detail/reviews view"],
                ["POST / PUT / DELETE", "/api/products | /api/products/:id", "Admin Only", "Inventory creation, price/stock editing, item deletion"],
                ["POST", "/api/products/:id/reviews", "Authenticated", "Submit verified customer product review & rating"],
                ["GET / POST / PUT / DELETE", "/api/cart/*", "Authenticated", "Persistent shopping cart item read/add/update/remove"],
                ["GET / POST", "/api/wishlist | /api/wishlist/toggle", "Authenticated", "Retrieve and toggle saved wishlist items"],
                ["POST / GET / PUT", "/api/orders/checkout | /my-orders | /:id/cancel", "Authenticated", "Atomic checkout, order history, and eligible cancellation"],
                ["GET / PUT", "/api/admin/orders | /api/admin/stats", "Admin Only", "Order fulfillment progression and store analytics KPIs"],
            ],
            [1800, 2900, 1300, 3020],
        ),

        heading("6. Difficulties Faced & Solutions Engineered"),
        bullet("Challenge 1 - Cloud Deployment Stability Without Hardcoded Credentials", "Deploying a MERN backend directly to Render can crash on startup if a team member or evaluator has not yet provisioned MONGO_URI. Solution: Engineered a dual-mode database layer using Mongoose when MONGO_URI is provided and seamlessly initializing a seeded atomic file store otherwise, while keeping all credentials out of Git via .env.example."),
        bullet("Challenge 2 - Preventing Overselling During Checkout", "Concurrent or duplicate cart checkouts could reduce inventory below zero if total calculation happened client-side. Solution: Server-side checkout re-fetches product prices and validates stock atomically before recording the order snapshot and decrementing quantities."),
        bullet("Challenge 3 - Role Escalation & Client-Only UI Hiding", "Hiding the Admin button in React alone is insecure because users could call POST /api/products directly. Solution: Enforced express middleware (protect + requireRole('admin')) on every admin and product mutation route, verified by automated HTTP 403 tests."),
        bullet("Challenge 4 - Legacy Hash Upgrade & Production Vite Builds", "Older seed records used non-bcrypt hashes and production Node containers skip devDependencies during install. Solution: Added automatic bcrypt migration checks during DB initialization and placed vite plus @vitejs/plugin-react cleanly in client dependencies so cloud builds always succeed."),

        heading("7. Verification Testing (12/12 Tests Passed) & Declaration"),
        para(
            "Executing npm test runs the automated suite in test/api_test.js against the live Express server and built React bundle (client/dist). "
            "All 12 end-to-end checks passed cleanly: GET / SPA delivery (200), /api/health MERN status (200), /api/products sorting (200), "
            "invalid login rejection (401), bcrypt + JWT customer login (200), customer calling admin analytics blocked (403), admin login (200), "
            "cart add (200), checkout & stock deduction (201), admin status update to Confirmed (200), admin product create & delete lifecycle (201/200), "
            "and missing API route handler (404)."
        ),
        para(
            "Academic Declaration: I hereby confirm that this project artifact titled 'TechVault - MERN Stack E-Commerce Platform' "
            "represents my authentic individual work completed for the Web Dev 3 Capstone Project.",
            bold=True, before=120
        ),
        para("Student Signature: SHIVAM | University Roll No: 2501660042 | K.R. Mangalam University", italic=True, color="1B365D"),
    ]

    body.append("""
    <w:sectPr>
      <w:headerReference w:type="default" r:id="rId2"/>
      <w:footerReference w:type="default" r:id="rId3"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1260" w:right="1260" w:bottom="1260" w:left="1260"/>
    </w:sectPr>
    """)

    doc_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>{"".join(body)}</w:body>
</w:document>"""

    with zipfile.ZipFile(output_path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', content_types)
        z.writestr('_rels/.rels', root_rels)
        z.writestr('word/_rels/document.xml.rels', doc_rels)
        z.writestr('word/styles.xml', styles)
        z.writestr('word/header1.xml', header)
        z.writestr('word/footer1.xml', footer)
        z.writestr('word/document.xml', doc_xml)

    desktop_copy = os.path.join(desktop_dir, os.path.basename(output_path))
    shutil.copy2(output_path, desktop_copy)
    print(f"[+] Successfully generated DOCX: {output_path} ({os.path.getsize(output_path):,} bytes)")
    print(f"[+] Copied DOCX to Desktop: {desktop_copy}")


if __name__ == "__main__":
    out_docx = os.path.join(current_dir, "SHIVAM_2501660042_FullStack_Capstone_Report.docx")
    build_fullstack_docx(out_docx)
