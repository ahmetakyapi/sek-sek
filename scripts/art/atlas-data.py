"""Extract the 24–46° E, 35–43° N portion of Natural Earth 1:10m. See atlas.mjs."""

import json
import sys
from pathlib import Path

import shapefile
from shapely import clip_by_rect, union_all
from shapely.geometry import shape

base = Path(sys.argv[1])
rect = (24, 35, 46, 43)


def parts(geometry):
    if geometry.is_empty:
        return
    if geometry.geom_type == "Polygon":
        yield geometry.exterior.coords
    elif geometry.geom_type == "LineString":
        yield geometry.coords
    elif hasattr(geometry, "geoms"):
        for child in geometry.geoms:
            yield from parts(child)


def segments(layer):
    return [
        [[round(x, 4), round(y, 4)] for x, y in row]
        for geometry in layer
        for row in parts(geometry.simplify(0.01))
    ]


def features(name, provinces=False):
    with shapefile.Reader(str(base / f"ne_10m_{name}.shp")) as source:
        for feature in source.iterShapeRecords(bbox=rect):
            if provinces and feature.record.adm0_a3 != "TUR":
                continue
            geometry = clip_by_rect(shape(feature.shape.__geo_interface__), *rect)
            if not geometry.is_empty:
                yield geometry


provinces = list(features("admin_1_states_provinces", provinces=True))
if len(provinces) != 81:
    raise ValueError("Türkiye için 81 il bekleniyor.")
data = {
    "land": segments(features("land")),
    "home": segments([union_all(provinces)]),
    "provinces": segments(provinces),
    "rivers": segments(features("rivers_lake_centerlines")),
    "lakes": segments(features("lakes")),
}
(base / "turkiye.json").write_text(json.dumps(data), encoding="utf-8")
