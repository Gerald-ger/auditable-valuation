"""Builds the zip a GitHub Release offers: the whole source, plus a built frontend.

    python deploy/package_release.py            # after `npm ci` in frontend/

Added 2026-12-13. Node is needed to build this app and not to run it, so the one
thing standing between a reader with Python and a working install was a second
toolchain. The zip carries the build, and install.bat / install.sh skip their two
Node steps when they find it.

They find it by `frontend/dist/PREBUILT`, not by `dist/` itself. A checkout that
has been built once also has a `dist/`, and skipping the build there would leave
somebody who had just pulled a newer version on the old page with nothing saying
so. `npm run build` empties `dist/` first, so the marker cannot outlive the build
it describes.

The source half is `git archive`, so only committed files can be in it:
`backend/data/` (positions, score history) is untracked and has no way in. It is the whole source rather than a trimmed copy because the
licence is AGPL-3.0, and because demo mode reads the fixtures under
`backend/tests/`.

Standard library only: it runs before anything is installed.
"""
from __future__ import annotations

import argparse
import pathlib
import shutil
import subprocess
import sys
import tomllib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
DIST = ROOT / "frontend" / "dist"
MARKER = "PREBUILT"
# Without the first there is no page; without the second the zip would hand out
# React and lightweight-charts with their licence notices stripped.
REQUIRED = ("index.html", "third-party-licenses.md")


def version() -> str:
    with open(ROOT / "pyproject.toml", "rb") as f:
        return tomllib.load(f)["project"]["version"]


def _git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, check=True,
                          capture_output=True, text=True).stdout.strip()


def package(out_dir: pathlib.Path, dist: pathlib.Path = DIST, ref: str = "HEAD") -> pathlib.Path:
    """Write the zip for `ref` with `dist` inside it, and return its path."""
    for name in REQUIRED:
        if not (dist / name).is_file():
            raise SystemExit(f"{dist / name} is missing - build the frontend first.")
    number, commit = version(), _git("rev-parse", f"{ref}^{{commit}}")
    folder = f"auditable-valuation-{number}"
    out_dir.mkdir(parents=True, exist_ok=True)
    # `-app`, because GitHub adds its own `auditable-valuation-<version>.zip` of
    # the bare source to every release and the two would share a name.
    target = (out_dir / f"{folder}-app.zip").resolve()
    _git("archive", "--format=zip", f"--prefix={folder}/", f"--output={target}", commit)

    with zipfile.ZipFile(target, "a", zipfile.ZIP_DEFLATED) as z:
        for path in sorted(p for p in dist.rglob("*") if p.is_file()):
            rel = path.relative_to(dist).as_posix()
            if rel != MARKER:
                z.write(path, f"{folder}/frontend/dist/{rel}")
        z.writestr(f"{folder}/frontend/dist/{MARKER}",
                   f"Version {number}, built from commit {commit}.\n"
                   "While this file is here, install.bat and install.sh skip the steps that need\n"
                   "Node. Building the frontend yourself (npm run build) removes it.\n")
    return target


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", type=pathlib.Path, default=ROOT / "release")
    ap.add_argument("--ref", default="HEAD", help="the commit whose source goes in")
    args = ap.parse_args()

    # The build reads the working tree and the source comes from the commit. If
    # they differ, the page in the zip is not the page its source describes.
    if subprocess.run(["git", "diff", "--quiet", args.ref, "--"], cwd=ROOT).returncode:
        raise SystemExit(f"The working tree differs from {args.ref}. Commit first.")
    npm = shutil.which("npm") or sys.exit("npm was not found.")
    subprocess.run([npm, "run", "build"], cwd=ROOT / "frontend", check=True)
    target = package(args.out, ref=args.ref)
    print(f"{target}  {target.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
