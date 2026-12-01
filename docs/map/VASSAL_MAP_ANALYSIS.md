# Vassal map extraction and road graph plan

**Update 2026-10-21:** The image-review pass has now exported 356 visually
confirmed edges with one screenshot per edge, 308 zone screenshots, and an
assessment of missing topology. See [MAP_EXTRACTION_ASSESSMENT.md](MAP_EXTRACTION_ASSESSMENT.md).
The method below describes the extraction design and remaining full-map work.

## Directly recoverable

The module's `TofC_v2.1_r2/buildFile` is XML. Its ToC board points to
`ToCv2 Map Reduced v3.jpg`, a **6675 × 5175** image. The nested `ZonedGrid`
contains **308** named zone polygons (272 `Space`/misspelled `Sapce`, 34
`Box`/`Bpx`, and two `Region` labels). The export at
`data/vassal_zones.csv` preserves each name, polygon, centroid and XML source.
It gives a pixel-to-zone lookup immediately:

```powershell
python tools/lookup_zone.py 1690 1600
# {"pixel": [1690.0, 1600.0], "zones": ["Space 701 Petrograd"]}
```

The polygons are Vassal hit regions; their centroids are **candidate** piece
anchors, not guaranteed art-label centers. They do not cover all pixels and
may overlap. The exported polygon is in the original board image's pixel
coordinate system. Scale by displayed image width / 6675 and height / 5175
for a browser canvas. Use the polygon itself for clicking instead of a fixed
radius to avoid collisions near Petrograd and other dense spaces.

`data/vassal_boards.csv` also identifies six distinct auxiliary boards/felts:
Faction Control Table, three force pools, and AC/PC card areas. The 14 zipped
Vassal saves and scenarios are indexed in `data/vassal_saved_games.csv`;
their `savedGame` members are encoded `!VCSK` streams. All 14 are now decoded
under [`data/vassal-saves/`](../../data/vassal-saves/README.md); the next pass
must join piece, stack and deck commands to recover initial placements. Saves
cannot be treated as rule or movement connectivity data.

## Not directly recoverable

The inspected XML has no explicit route/adjacency elements or table. `Zone`
paths describe the clickable areas only. The save files are snapshots of
piece placement. The current 356-edge verified subset is not yet proven to be
a complete rule-legal movement graph;
do **not** connect polygons merely because they touch. The map includes
rail, Road 1, Road 2, sea and exceptional paths, with different movement and
SR consequences (Rulebook §§3.11-3.17, 7.11-7.12, 9). See
`docs/rules/source-text/rulebook.md` and the original map image.

## Image extraction method for edges

1. **Establish nodes:** use `vassal_zones.csv` names/numbers as the canonical
   candidate list. Normalize only clear typos in a separate alias table;
   preserve original IDs and spellings. Compare all zone IDs against the
   Rulebook and Supplement setup lists and map print. A map region is not
   automatically a traversable space.
2. **Calibrate and mask:** keep the original 6675×5175 raster; crop out
   charts, inset tracks and card areas. Mask each circular/boxed node and
   major labels with a small margin so text, terrain lines and art do not
   become route segments. Use the existing polygons to guide node masks.
3. **Segment each route type separately:** sample line colors/styles on
   verified small crops. Use HSV/Lab color distance plus local contrast for
   dark rail versus pale Road 1/2 lines. Road 2 requires its printed style,
   not just color. Detect sea links and exceptional borders separately.
4. **Trace candidates:** clean with morphology; skeletonize each route mask;
   find endpoints/junctions. Associate a trace endpoint to the nearest
   plausible polygon, constrained by line entering that polygon. Trace through
   bends and junctions; store the image polyline and a confidence score.
5. **Human review:** render each candidate as a colored overlay on the map.
   Verify every proposed pair, route type and any crossing that is not a
   junction. Mark missing edges manually. Review especially Far East inset
   boxes, ports, Road 2 and dense Petrograd/Moskva areas.
6. **Graph validation:** store in `csv/edges.csv` with `from,to,type,source_crop,
   review_status`. Check symmetric links, no missing zone IDs, degree and
   connected-component outliers; run pathfinding examples from the Rulebook.
   Separate graph reachability from permission predicates (faction control,
   season, supply, rail eligibility, special event).

This is a candidate-generation pipeline, not an automatic authoritative
topology. The first implementation milestone should create and hand-check
one region, then scale to the full map. Save provenance per edge so that
future rules or image corrections can be audited.
