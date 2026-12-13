"""The zip on the Releases page: what is in it, and what must never be.

release.yml installs the real zip on three systems, but only when a packaging
file changes or a tag is pushed. These run on every push, and cover what a change
elsewhere could break without touching one: a file leaving git that the zip
needs, or the three places that name the marker drifting apart.
"""
from __future__ import annotations

import importlib.util
import pathlib
import subprocess
import tomllib
import zipfile

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[2]

# From inside the release zip itself, or a "Download ZIP", there is no repository
# to archive.
pytestmark = pytest.mark.skipif(not (ROOT / ".git").exists(), reason="not a git checkout")


def _load():
    spec = importlib.util.spec_from_file_location(
        "package_release", ROOT / "deploy" / "package_release.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


packager = _load()


@pytest.fixture(scope="module")
def dist(tmp_path_factory):
    """A stand-in build, since the backend job never runs `npm run build`."""
    d = tmp_path_factory.mktemp("dist")
    (d / "assets").mkdir()
    (d / "assets" / "index-abc.js").write_text("app", encoding="utf-8")
    (d / "index.html").write_text("<p>page</p>", encoding="utf-8")
    (d / "third-party-licenses.md").write_text("# Licenses", encoding="utf-8")
    (d / packager.MARKER).write_text("left by an earlier release", encoding="utf-8")
    return d


@pytest.fixture(scope="module")
def release(dist, tmp_path_factory):
    with zipfile.ZipFile(packager.package(tmp_path_factory.mktemp("out"), dist=dist)) as z:
        assert z.testzip() is None
        yield z


@pytest.fixture(scope="module")
def folder():
    with open(ROOT / "pyproject.toml", "rb") as f:
        return f"auditable-valuation-{tomllib.load(f)['project']['version']}/"


def test_it_carries_the_build_and_everything_the_app_and_its_demo_read(release, folder):
    names = set(release.namelist())
    for path in ("frontend/dist/index.html", "frontend/dist/assets/index-abc.js",
                 "frontend/dist/third-party-licenses.md", "install.bat", "install.sh",
                 "run.bat", "run.sh", "backend/main.py", "backend/requirements.txt",
                 "backend/tests/fixtures/AAPL.json", "frontend/src/App.jsx", "LICENSE",
                 "README.md", "README.zh-Hant.md"):
        assert folder + path in names, path


def test_everything_is_in_one_folder_and_listed_once(release, folder):
    names = release.namelist()
    assert all(n.startswith(folder) for n in names)
    assert len(names) == len(set(names))


def test_nothing_personal_or_generated_is_in_it(release):
    """`backend/data/` holds the owner's positions and score history."""
    banned = ("backend/data/", ".db", "/.venv/", "/node_modules/", "/.git/", "user_settings")
    assert [n for n in release.namelist() if any(b in n for b in banned)] == []


def test_the_marker_names_the_commit_it_was_built_from(release, folder):
    commit = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, check=True,
                            capture_output=True, text=True).stdout.strip()
    assert commit in release.read(f"{folder}frontend/dist/{packager.MARKER}").decode()


def test_shell_scripts_can_run_and_batch_files_keep_windows_line_endings(release, folder):
    for name in ("install.sh", "run.sh", "start-demo.sh"):
        assert release.getinfo(folder + name).external_attr >> 16 & 0o100, name
        assert b"\r\n" not in release.read(folder + name), name
    for name in ("install.bat", "run.bat", "start-demo.bat"):
        text = release.read(folder + name)
        assert text.count(b"\n") == text.count(b"\r\n") > 0, name


@pytest.mark.parametrize("missing", packager.REQUIRED)
def test_it_refuses_a_build_without_its_page_or_its_licences(missing, dist, tmp_path):
    for name in packager.REQUIRED:
        if name != missing:
            (tmp_path / name).write_text("x", encoding="utf-8")
    with pytest.raises(SystemExit, match=missing):
        packager.package(tmp_path / "out", dist=tmp_path)


def test_both_installers_and_both_demo_launchers_look_for_the_same_marker():
    for name in ("install.bat", "start-demo.bat"):
        assert rf"frontend\dist\{packager.MARKER}" in (ROOT / name).read_text(encoding="utf-8"), name
    for name in ("install.sh", "start-demo.sh"):
        assert f"frontend/dist/{packager.MARKER}" in (ROOT / name).read_text(encoding="utf-8"), name


def test_the_frontend_build_writes_the_licence_file_the_zip_requires():
    config = (ROOT / "frontend" / "vite.config.js").read_text(encoding="utf-8")
    assert "license: { fileName: 'third-party-licenses.md' }" in config


def test_the_version_about_to_be_released_has_notes():
    assert (ROOT / "docs" / "releases" / f"v{packager.version()}.md").is_file()
