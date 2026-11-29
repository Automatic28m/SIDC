# Pit watch pipeline (snapshot of the scripts used on 28 November 2026)

Order: 01_extract_landuse.py, change.py, final.py (reads render.py), down.py, flood.py, pop.py.

These ran from one temporary working folder. File paths are hard coded and the scripts have not been
re-run from this folder. Inputs to fetch first: LDD Landuse_pri.zip, Overpass results for the two
query files (osm.json, osm3.json), and the WorldPop 2026 100 m grid (pop.tif).
Packages: numpy, rasterio, pyproj, pyshp, openpyxl, pillow, xlrd.
