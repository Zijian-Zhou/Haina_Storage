"""Pure-Python SM3 (GB/T 32905-2016).

Used when the bundled Windows DLL cannot be loaded, e.g. on Linux / in Docker.
"""

_IV = (
    0x7380166F, 0x4914B2B9, 0x172442D7, 0xDA8A0600,
    0xA96F30BC, 0x163138AA, 0xE38DEE4D, 0xB0FB0E4E,
)
_MASK = 0xFFFFFFFF


def _rotl(x, n):
    n %= 32
    return ((x << n) | (x >> (32 - n))) & _MASK


def _p0(x):
    return x ^ _rotl(x, 9) ^ _rotl(x, 17)


def _p1(x):
    return x ^ _rotl(x, 15) ^ _rotl(x, 23)


_T = [_rotl(0x79CC4519 if j < 16 else 0x7A879D8A, j) for j in range(64)]


def _compress(v, block):
    w = [int.from_bytes(block[i:i + 4], "big") for i in range(0, 64, 4)]
    for j in range(16, 68):
        w.append(_p1(w[j - 16] ^ w[j - 9] ^ _rotl(w[j - 3], 15)) ^ _rotl(w[j - 13], 7) ^ w[j - 6])
    w1 = [w[j] ^ w[j + 4] for j in range(64)]

    a, b, c, d, e, f, g, h = v
    for j in range(64):
        a12 = _rotl(a, 12)
        ss1 = _rotl((a12 + e + _T[j]) & _MASK, 7)
        ss2 = ss1 ^ a12
        if j < 16:
            ff = a ^ b ^ c
            gg = e ^ f ^ g
        else:
            ff = (a & b) | (a & c) | (b & c)
            gg = (e & f) | (~e & g)
        tt1 = (ff + d + ss2 + w1[j]) & _MASK
        tt2 = (gg + h + ss1 + w[j]) & _MASK
        d, c, b, a = c, _rotl(b, 9), a, tt1
        h, g, f, e = g, _rotl(f, 19), e, _p0(tt2)
    return tuple(x ^ y for x, y in zip(v, (a, b, c, d, e, f, g, h)))


class SM3Hash:
    def __init__(self):
        self._v = _IV
        self._buf = b""
        self._len = 0

    def update(self, data):
        self._len += len(data)
        data = self._buf + bytes(data)
        end = len(data) - len(data) % 64
        for i in range(0, end, 64):
            self._v = _compress(self._v, data[i:i + 64])
        self._buf = data[end:]
        return self

    def digest(self):
        bit_len = self._len * 8
        pad = b"\x80" + b"\x00" * ((55 - self._len) % 64) + bit_len.to_bytes(8, "big")
        v = self._v
        tail = self._buf + pad
        for i in range(0, len(tail), 64):
            v = _compress(v, tail[i:i + 64])
        return b"".join(x.to_bytes(4, "big") for x in v)


def sm3_bytes(data):
    return SM3Hash().update(data).digest()


def sm3_path(path, chunk_size=1 << 20):
    h = SM3Hash()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(chunk_size)
            if not chunk:
                break
            h.update(chunk)
    return h.digest()
