# South approach at 392 Albert

[City spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537436.88,4814247.58,537526.88,4814337.58&bboxSR=26917&imageSR=26917&size=900,900&layers=show:44&format=jpg&f=image) and [summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537436.88,4814247.58,537526.88,4814337.58&bboxSR=26917&imageSR=26917&size=900,900&layers=show:43&format=jpg&f=image) show the same approach south of Cardill. [Street View](https://www.google.com/maps/@43.480489,-80.5365914,0a,73.7y,60h,78t/data=!3m4!1e1!3m2!1su52T4I0fMrI725PKl9R5mA!2e0) shows 392, a hedge, the broad right walk and a narrower stepped connection to the left. The [City's June 2016 accessibility guide, printed p.59](https://www.waterloo.ca/media/2osdss5t/accessibility-standards-guide.pdf#page=66) photographs the smooth turn from both ends. Only the broad approach and its return are traced.

Use upper-left image coordinates at 10 cm/px. Convert (537436.88 + u/10, 4814337.58 - v/10) from EPSG:26917 to longitude and latitude, then x = 80920(lon + 80.542), z = 111110(43.47 - lat). Relative to (443.585,-1179.168) project southeast (.465,.885) and northeast (.885,-.465).

* Mouth (497,528) to (508,551) gives stations 9.05 to 11.63 m, about 2.6 m wide. The Albert sidewalk is already slightly wider and shifted toward the building. Overlap it to avoid a grass seam.
* Bed corners (508,515), (513,493) give stations 8.45 and 6.74 at offsets 2.04 and 3.59 m. Fit the inside return against the existing wall.
* Cardill sidewalk bend (337,243) falls within 0.7 m of (432.31,-1200.65). The southern roof corner (532,494) falls about 0.7 m from (451.49,-1174.31). Allow roughly 0.7 m registration uncertainty and 0.2–0.3 m in edge readings, more under shadows. The building-side extent is inferred. No surveyed grade or door access is implied.

The polygon in tools/surfaces.mjs uses the shared concrete material. Its raster footprint is on land/1_-5.png and the corresponding half-metre cover cells. Test with node --test tests/albert-392.test.mjs.
