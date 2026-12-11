"""
=============================================================================
FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT - MERN STACK)
Student Name: SHIVAM | Roll Number: 2501660042
Institution: School of Engineering & Technology, K.R. Mangalam University
Course: Web Dev 3 - Major Capstone Project (10 Marks)
=============================================================================
Module: build_zip.py
Packages all MERN Full-Stack deliverables cleanly into SHIVAM_2501660042_FullStack.zip
(excludes node_modules, .git, __pycache__, .env, and *.tmp files).
=============================================================================
"""

import os
import zipfile
import shutil

project_dir = os.path.dirname(os.path.abspath(__file__))
desktop_dir = os.path.dirname(project_dir)

top_files = [
    "SHIVAM_2501660042_FullStack_Capstone_Report.pdf",
    "SHIVAM_2501660042_FullStack_Capstone_Report.docx",
    "test_execution_trace.txt",
    "package.json",
    "package-lock.json",
    "render.yaml",
    ".env.example",
    ".gitignore",
    "README.md",
]

top_dirs = ["client", "server", "test"]
excluded_parts = {"node_modules", ".git", "__pycache__"}

zip_name = "SHIVAM_2501660042_FullStack.zip"
target_zip = os.path.join(project_dir, zip_name)

print(f"[*] Packaging MERN Full-Stack archive: {target_zip}")
with zipfile.ZipFile(target_zip, "w", zipfile.ZIP_DEFLATED) as z:
    for item in top_files:
        full_path = os.path.join(project_dir, item)
        if os.path.isfile(full_path):
            arc = os.path.join("SHIVAM_2501660042_FullStack_Capstone", item)
            z.write(full_path, arc)
            if item.endswith(".pdf") or item.endswith(".docx") or item == "README.md":
                z.write(full_path, item)
            print(f"  [+] Added file: {item}")

    for folder in top_dirs:
        full_folder = os.path.join(project_dir, folder)
        if not os.path.isdir(full_folder):
            continue
        for root, dirs, files in os.walk(full_folder):
            dirs[:] = [d for d in dirs if d not in excluded_parts]
            for f in files:
                if f == ".env" or f.endswith(".tmp") or f.endswith(".log"):
                    continue
                file_full = os.path.join(root, f)
                rel_path = os.path.relpath(file_full, project_dir)
                arc = os.path.join("SHIVAM_2501660042_FullStack_Capstone", rel_path)
                z.write(file_full, arc)
                print(f"  [+] Added asset: {rel_path}")

desktop_zip = os.path.join(desktop_dir, zip_name)
shutil.copy2(target_zip, desktop_zip)
print(f"[SUCCESS] Archive created: {target_zip} ({os.path.getsize(target_zip) / 1024:.1f} KB)")
print(f"[SUCCESS] Copied archive to Desktop: {desktop_zip}")
