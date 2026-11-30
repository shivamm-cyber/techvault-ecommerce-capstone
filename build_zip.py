"""
=============================================================================
FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT)
Student Name: SHIVAM | Roll Number: 2501660042
Institution: School of Engineering & Technology, K.R. Mangalam University
Course: Full-Stack Web Development Capstone Project (10 Marks)
=============================================================================
Module: build_zip.py
Packages all Full-Stack project deliverables into the official submission ZIP archive.
=============================================================================
"""

import os
import zipfile
import shutil

project_dir = os.path.dirname(os.path.abspath(__file__))
scratch_dir = os.path.dirname(project_dir)

items = [
    "SHIVAM_2501660042_FullStack_Capstone_Report.pdf",
    "SHIVAM_2501660042_FullStack_Capstone_Report.docx",
    "test_execution_trace.txt",
    "package.json",
    "README.md",
    "client",
    "server",
    "test"
]

zip_name = "SHIVAM_2501660042_FullStack.zip"
target_zip = os.path.join(project_dir, zip_name)

print(f"[*] Packaging Full-Stack archive: {target_zip}")
with zipfile.ZipFile(target_zip, 'w', zipfile.ZIP_DEFLATED) as z:
    for item in items:
        full_path = os.path.join(project_dir, item)
        if not os.path.exists(full_path):
            continue

        if os.path.isfile(full_path):
            arc = os.path.join("SHIVAM_2501660042_FullStack_Capstone", item)
            z.write(full_path, arc)
            if item.endswith(".pdf") or item.endswith(".docx") or item == "README.md":
                z.write(full_path, item)
            print(f"  [+] Added file: {item}")
        elif os.path.isdir(full_path):
            for root, dirs, files in os.walk(full_path):
                if "node_modules" in root:
                    continue
                for f in files:
                    file_full = os.path.join(root, f)
                    rel_path = os.path.relpath(file_full, project_dir)
                    arc = os.path.join("SHIVAM_2501660042_FullStack_Capstone", rel_path)
                    z.write(file_full, arc)
                    print(f"  [+] Added asset: {rel_path}")

shutil.copy2(target_zip, os.path.join(scratch_dir, zip_name))
print(f"[SUCCESS] Archive created: {target_zip} ({os.path.getsize(target_zip)/1024:.1f} KB)")
