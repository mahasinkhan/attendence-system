"""
Pytest configuration file
Ensures proper Python path configuration for test imports
"""

import sys
import os
from pathlib import Path

# Get the project root (parent of tests directory)
tests_dir = Path(__file__).parent
project_root = tests_dir.parent

# Add project root to sys.path at the beginning
if str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))

# Change working directory to project root
os.chdir(project_root)

print(f"Project root: {project_root}")
print(f"Python path: {sys.path[0]}")
print(f"Working directory: {os.getcwd()}")