"""Verifies all components, dependencies, imports, and directories.
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

def main():
    print("=" * 60)
    print(" Verifying Natural Selection Installation")
    print("=" * 60)

    # 1. Imports
    modules = [
        "numpy", "pydantic", "fastapi", "uvicorn", "websockets",
        "simulation.engine", "simulation.fly.fly",
        "simulation.genetics.genome", "simulation.evolution.selection",
        "backend.main", "backend.database"
    ]
    for mod in modules:
        try:
            __import__(mod)
            print(f"[OK] Import: {mod}")
        except Exception as e:
            print(f"[FAIL] Import: {mod} ({e})")
            sys.exit(1)

    # 2. Directory checks
    required_dirs = [
        "simulation", "simulation/fly", "simulation/brain",
        "simulation/genetics", "simulation/evolution", "simulation/environment",
        "backend", "frontend", "data", "external", "tests", "docs"
    ]
    for d in required_dirs:
        if os.path.isdir(d):
            print(f"[OK] Directory: {d}")
        else:
            print(f"[FAIL] Missing directory: {d}")
            sys.exit(1)

    print("\n[SUCCESS] All backend systems and dependencies verified successfully.")

if __name__ == "__main__":
    main()
