import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("archive_images", Path(__file__).with_name("archive-images.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

restore_spec = importlib.util.spec_from_file_location("restore_images", Path(__file__).with_name("restore-images.py"))
restore_module = importlib.util.module_from_spec(restore_spec)
restore_spec.loader.exec_module(restore_module)

class ArchiveTests(unittest.TestCase):
    def test_archive(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            module.ROOT = root / "repo"
            module.ROOT.mkdir()
            destination = root / "backup"
            for name in ("a.png", "b.png"):
                (module.ROOT / name).write_bytes(b"fixture")
            entries = [dict(path=name, source="test fixture", rights_evidence="synthetic test", archive_authorized=True) for name in ("a.png", "b.png")]
            manifest = module.archive(entries, destination)
            self.assertEqual(manifest, module.archive(entries, destination))
            blobs = list((destination / "originals").glob("*/*"))
            self.assertEqual(len(blobs), 1)
            with self.assertRaises(ValueError):
                module.archive([dict(entries[0], archive_authorized=False)], destination)
            staging = root / "staging"
            self.assertEqual(restore_module.restore(manifest, staging, True), 2)
            self.assertFalse(staging.exists())
            self.assertEqual(restore_module.restore(manifest, staging), 2)
            self.assertEqual((staging / "a.png").read_bytes(), b"fixture")
            (staging / "a.png").write_bytes(b"existing")
            with self.assertRaises(ValueError):
                restore_module.restore(manifest, staging)
            self.assertEqual((staging / "a.png").read_bytes(), b"existing")
            blobs[0].write_bytes(b"corrupt")
            with self.assertRaises(ValueError):
                module.archive(entries, destination)

if __name__ == "__main__":
    unittest.main()
