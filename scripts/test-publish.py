"""Isolated publication and recovery tests. No server or credentials required."""
import json
import tempfile
import unittest
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from unittest.mock import patch

spec = spec_from_file_location('publish', Path(__file__).with_name('publish-static.py'))
deploy = module_from_spec(spec)
spec.loader.exec_module(deploy)


class TestPublish(unittest.TestCase):
    def setUp(self):
        storage = tempfile.TemporaryDirectory()
        self.addCleanup(storage.cleanup)
        root = Path(storage.name).resolve()
        self.site = root / 'dist'
        self.site.mkdir()
        self.package = root / 'release'
        self.updates = self.package / 'updates'
        self.updates.mkdir(parents=True)
        self.index = self.site / 'index.html'
        self.index.write_bytes(b'old')
        self.previous = deploy.digest(self.index)
        (self.site / 'play.html').write_bytes(b'v1')
        (self.site / 'keep.txt').write_bytes(b'unmodified')
        (self.updates / 'play.html').write_bytes(b'v2')
        (self.updates / 'play.html.br').write_bytes(b'encoded')
        (self.updates / 'index.html').write_bytes(b'new')
        hashes = {p.name: deploy.digest(p) for p in self.updates.iterdir()}
        hashes['keep.txt'] = deploy.digest(self.site / 'keep.txt')
        (self.package / 'manifest.json').write_text(json.dumps(hashes))

    def publish(self):
        return deploy.publish(self.site, self.package, self.previous)

    def check_original(self):
        self.assertEqual(self.index.read_bytes(), b'old')
        self.assertEqual((self.site / 'play.html').read_bytes(), b'v1')
        self.assertFalse((self.site / 'play.html.br').exists())

    def test_publish_and_restore(self):
        mount_id = self.site.stat().st_ino
        self.assertEqual(deploy.publish(self.site, self.package, self.previous, True), 3)
        self.assertFalse((self.package / 'before').exists())
        self.assertEqual(self.publish(), 3)
        backup = self.package / 'before'
        self.assertEqual(mount_id, self.site.stat().st_ino)
        self.assertTrue((backup / 'keep.txt').samefile(self.site / 'keep.txt'))
        self.assertFalse((backup / 'index.html').samefile(self.index))
        self.assertEqual((backup / 'play.html').read_bytes(), b'v1')
        self.assertEqual(self.index.read_bytes(), b'new')
        journal = json.loads((self.package / 'journal.json').read_text())
        deploy.restore(self.site, self.package, journal['changes'])
        self.check_original()

    def test_automatic_recovery(self):
        write = deploy.replace_file

        def fail_before_index(src, dest, expected):
            if dest == self.index:
                self.assertEqual((self.site / 'play.html').read_bytes(), b'v2')
                raise RuntimeError('simulated failure')
            write(src, dest, expected)

        with patch.object(deploy, 'replace_file', fail_before_index):
            with self.assertRaisesRegex(RuntimeError, 'simulated'):
                self.publish()
        self.check_original()

    def test_reject_corrupted_upload(self):
        (self.updates / 'play.html').write_bytes(b'corrupt')
        with self.assertRaisesRegex(ValueError, 'Unverified'):
            self.publish()
        self.check_original()

    def test_reject_stale_sidecar(self):
        (self.site / 'play.html.gz').write_bytes(b'old compressed')
        with self.assertRaisesRegex(ValueError, 'Stale encoding'):
            self.publish()
        self.check_original()


if __name__ == '__main__':
    unittest.main()
