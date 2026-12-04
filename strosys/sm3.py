import ctypes
import os.path

from HNS_DFS.settings import BASE_DIR
from strosys import sm3_py

_NATIVE_DIR = os.path.join(BASE_DIR, "strosys", "native")
# Tried in order; the first library that loads wins. HNS_SM3_LIB may name one
# explicitly, and HNS_SM3_BACKEND=python forces the pure-Python implementation.
#   (path, length type of sm3()'s second argument)
_CANDIDATES = [
    (os.path.join(_NATIVE_DIR, "libsm3.so"), ctypes.c_size_t),       # built from native/sm3.c
    (os.path.join(_NATIVE_DIR, "sm3.dll"), ctypes.c_size_t),         # built from native/sm3.c
    (os.path.join(BASE_DIR, "strosys", "export_sm3.dll"), ctypes.c_int),  # original Windows build
]


def _load_library():
    if os.environ.get("HNS_SM3_BACKEND", "").lower() == "python":
        return None
    candidates = list(_CANDIDATES)
    if os.environ.get("HNS_SM3_LIB"):
        candidates.insert(0, (os.environ["HNS_SM3_LIB"], ctypes.c_size_t))
    for path, len_type in candidates:
        if not os.path.isfile(path):
            continue
        try:
            lib = ctypes.CDLL(path)
        except OSError:
            continue
        lib.sm3.argtypes = [ctypes.c_char_p, len_type, ctypes.c_char_p]
        lib.sm3.restype = None
        lib.sm3_file.argtypes = [ctypes.c_char_p, ctypes.c_char_p]
        lib.sm3_file.restype = ctypes.c_int
        return lib
    # No native library (e.g. Linux without a compiled libsm3.so): fall back
    # to the pure-Python implementation, which yields identical hashes.
    return None


_SM3_LIB = _load_library()
BACKEND = "python" if _SM3_LIB is None else "native"


class sm3:
    def __init__(self):
        self.sm3dll = _SM3_LIB

    def sm3_file(self, path):
        if self.sm3dll is None:
            return sm3_py.sm3_path(path).hex().upper()
        out = ctypes.create_string_buffer(32)
        rc = self.sm3dll.sm3_file(os.fsencode(path), out)
        if rc != 0:
            raise OSError("SM3 failed to read %s (code %d)" % (path, rc))
        return out.raw.hex().upper()

    def sm3_bytes(self, data):
        if self.sm3dll is None:
            return sm3_py.sm3_bytes(data).hex().upper()
        out = ctypes.create_string_buffer(32)
        self.sm3dll.sm3(data, len(data), out)
        return out.raw.hex().upper()

    def cal_sm3(self, buf):
        return self.sm3_bytes(buf.encode())

    def get_block_hash(self, path):
        with open(path, "rb") as f:
            f.seek(32)
            buf = f.read(32)
        return buf.hex().upper()

    def cal_block_hash(self, path, token=None):
        # SM3 of the block body (everything after the 96-byte header). `token`
        # is no longer needed: the body used to be copied to a temp file named
        # after it just to hash that file.
        with open(path, "rb") as f:
            f.seek(96)
            return self.sm3_bytes(f.read())

    """def is_used(self, file_name):
        try:
            vHandle = win32file.CreateFile(file_name, win32file.GENERIC_READ, 0, None, win32file.OPEN_EXISTING,
                                           win32file.FILE_ATTRIBUTE_NORMAL, None)
            return int(vHandle) == win32file.INVALID_HANDLE_VALUE
        except:
            return True"""
