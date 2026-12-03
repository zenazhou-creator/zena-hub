import zlib, struct

# 低饱和淡紫圆角底 + 白色小鱼；4x 超采样做平滑边缘
S = 256
SS = 4
N = S * SS

BG_TOP = (154, 139, 184)
BG_BOTTOM = (109, 92, 144)
FISH = (255, 255, 255)
EYE = (76, 64, 100)


def inside_round(x, y, r=58 * SS):
    cx = min(max(x, r), N - 1 - r)
    cy = min(max(y, r), N - 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def inside_ellipse(x, y, cx, cy, rx, ry):
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def inside_circle(x, y, cx, cy, r):
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def inside_polygon(x, y, pts):
    inside = False
    j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]
        xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def lerp(a, b, k):
    return tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


def sample(x, y):
    if not inside_round(x, y):
        return (0, 0, 0, 0)

    k = y / max(1, N - 1)
    color = lerp(BG_TOP, BG_BOTTOM, k)

    # 鱼身：朝左，圆润椭圆；鱼尾：右侧展开的梯形
    body = inside_ellipse(x, y, 105 * SS, 128 * SS, 70 * SS, 44 * SS)
    tail = inside_polygon(x, y, [
        (156 * SS, 92 * SS), (218 * SS, 58 * SS),
        (198 * SS, 128 * SS), (218 * SS, 198 * SS),
        (156 * SS, 164 * SS), (176 * SS, 128 * SS)
    ])
    if body or tail:
        color = FISH

    # 小气泡：半透明白色，叠在背景上
    for cx, cy, r in [(205, 42, 6), (230, 30, 4)]:
        if inside_circle(x, y, cx * SS, cy * SS, r * SS):
            color = lerp(color, FISH, 0.75)

    # 眼睛：深色圆点
    if inside_circle(x, y, 68 * SS, 112 * SS, 8 * SS):
        color = EYE

    return (*color, 255)


raw = bytearray()
for py in range(S):
    raw.append(0)  # PNG filter: None
    for px in range(S):
        sr = sg = sb = sa = 0
        for sy in range(SS):
            for sx in range(SS):
                r, g, b, a = sample(px * SS + sx, py * SS + sy)
                sr += r * a
                sg += g * a
                sb += b * a
                sa += a
        if sa:
            raw += bytes((round(sr / sa), round(sg / sa), round(sb / sa), round(sa / (SS * SS))))
        else:
            raw += bytes((0, 0, 0, 0))


def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)


png = b'\x89PNG\r\n\x1a\n'
png += chunk(b'IHDR', struct.pack('>IIBBBBB', S, S, 8, 6, 0, 0, 0))
png += chunk(b'IDAT', zlib.compress(bytes(raw), 9))
png += chunk(b'IEND', b'')

out = r'C:/Users/admin/WorkBuddy/2026-11-30-12-09-32/workspace/zena-hub/icon.png'
open(out, 'wb').write(png)
print('WROTE', out, len(png))
