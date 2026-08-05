from fastapi import APIRouter, Query, HTTPException
from typing import Optional
import pandas as pd
import os

router = APIRouter()

# Approximate centroid coordinates for Kerala's 14 districts (lat, lon). These are NOT precise
# administrative boundaries -- they're used to draw a small illustrative box per district so the
# map has something real to render. Swap in real GeoJSON district boundaries (e.g. from
# OpenStreetMap / an official shapefile) when there's time; until then this is an honest
# approximation, not a claim of survey-accurate borders.
KERALA_DISTRICT_COORDS = {
    'THIRUVANANTHAPURAM': (8.5241, 76.9366), 'KOLLAM': (8.8932, 76.6141),
    'PATHANAMTHITTA': (9.2648, 76.7870), 'ALAPPUZHA': (9.4981, 76.3388),
    'KOTTAYAM': (9.5916, 76.5222), 'IDUKKI': (9.8497, 76.9681),
    'ERNAKULAM': (10.0000, 76.3000), 'THRISSUR': (10.5276, 76.2144),
    'PALAKKAD': (10.7867, 76.6548), 'MALAPPURAM': (11.0510, 76.0711),
    'KOZHIKODE': (11.2588, 75.7804), 'WAYANAD': (11.6854, 76.1320),
    'KANNUR': (11.8745, 75.3704), 'KASARAGOD': (12.4996, 74.9869),
}
_BOX_HALF_WIDTH = 0.15  # degrees -- purely for a visible box on the map, not a real boundary

_RISK_TABLE_PATH = os.path.join(
    os.path.dirname(__file__), "..", "ml_artifacts", "kerala_district_risk_table.csv"
)


def _make_polygon(lat: float, lon: float, half_width: float = _BOX_HALF_WIDTH) -> dict:
    return {
        "type": "Polygon",
        "coordinates": [[
            [lon - half_width, lat - half_width],
            [lon + half_width, lat - half_width],
            [lon + half_width, lat + half_width],
            [lon - half_width, lat + half_width],
            [lon - half_width, lat - half_width],
        ]],
    }


@router.get("/")
async def get_zones(
    bbox: Optional[str] = Query(
        None,
        description="Bounding box (minLon,minLat,maxLon,maxLat) -- accepted but not yet applied as a spatial filter",
    )
):
    try:
        risk_df = pd.read_csv(_RISK_TABLE_PATH)

        features = []
        skipped = []
        for _, row in risk_df.iterrows():
            district = str(row["District"])
            coords = KERALA_DISTRICT_COORDS.get(district.upper())
            if coords is None:
                skipped.append(district)
                continue
            lat, lon = coords
            features.append({
                "type": "Feature",
                "properties": {
                    "zone_id": district.title(),
                    "population": int(row["population"]),
                    # risk_score is the Layer 2 combined score (rainfall + DFSI + elevation +
                    # population), 0-1, precomputed and shipped alongside the model artifacts
                    "current_risk": round(float(row["risk_score"]), 4),
                    # normalized rainfall-risk proxy, 0-1 -- one of the inputs risk_score is
                    # itself composed from, exposed separately for the map's rainfall lens
                    "rainfall_index": round(float(row["rainfall_risk_proxy_norm"]), 4),
                },
                "geometry": _make_polygon(lat, lon),
            })

        if skipped:
            print(f"zones: no centroid coordinates for {skipped}, skipped from response")

        geojson_data = {"type": "FeatureCollection", "features": features}

        if not geojson_data["features"]:
            raise ValueError("No zone data available -- check kerala_district_risk_table.csv")

        return geojson_data

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail="Risk table not found at app/ml_artifacts/kerala_district_risk_table.csv",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving zone boundaries: {str(e)}")
