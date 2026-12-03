import zlib, struct

S = 256
BG = (79, 70, 229)      # indigo
FG = (255, 255, 255)
TRANSPARENT = 0

def rounded(x, y, r=48):
    # inside rounded rect with corner radius r
    cx = min(max(x, r), S - 1 - r)
    cy = min(max(y, r), S - 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

def is_z(x, y):
    # Z glyph: top bar, diagonal, bottom bar
    t = 26  # thickness
    if 62 <= y <= 62 + t and 66 <= x <= 190: return True
    if 190 - t <= y <= 190 and 66 <= x <= 190: return True
    # diagonal from (66,62+t) to (190, 190-t)
    x0, y0, x1, y1 = 66, 88, 190, 164
    dx, dy = x1 - x0, y1 - y0
    for px in range(x0, x1 + 1):
        py = y0 + dy * (px - x0) / dx
        if abs(y - py) <= t / 2: return True
    return False

raw = bytearray()
for y in range(S):
    raw.append(0)
    for x in range(S):
        if rounded(x, y) and is_z(x, y):
            raw += bytes(FG) + bytes([255])
        elif rounded(x, y):
            raw += bytes(BG) + bytes([255])
        else:
            raw += bytes([0, 0, 0, TRANSPARENT])

def chunk(tag, data):
    c = struct.pack('>I', len(data)) + tag + data
    return c + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

png = b'\x89PNG\r\n\x1a\n'
png += chunk(b'IHDR', struct.pack('>IIBBBBB', S, S, 8, 6, 0, 0, 0))
png += chunk(b'IDAT', zlib.compress(bytes(raw), 9))
png += chunk(b'IEND', b'')

out = r'C:/Users/admin/WorkBuddy/2026-11-30-12-09-32/workspace/zena-hub/icon.png'
open(out, 'wb').write(png)
print('WROTE', out, len(png))
