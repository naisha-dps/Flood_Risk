from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List

router = APIRouter()


class ZoneData(BaseModel):
    zone_id: str = Field(..., description="Name or ID of the district")
    risk_score: float = Field(..., description="Flood risk score (0-1) from the ML model")
    population: int = Field(..., description="Total population in the affected zone")
    distance_km: float = Field(..., description="Distance from the central resource depot in km")


class AllocationRequest(BaseModel):
    active_zones: List[ZoneData]
    constraint_mode: str = Field("standard", description="Allocation mode: 'standard' or 'strict'")
    available_shelters: int = Field(500, description="Total available shelter units in inventory")
    available_boats: int = Field(50, description="Total available rescue boats in inventory")

@router.post("/")
async def calculate_resource_allocation(payload: AllocationRequest):
    try:
        scored_zones = []
        



        for zone in payload.active_zones:
            priority_score = (zone.risk_score * zone.population) / (zone.distance_km + 1)
            
            scored_zones.append({
                "zone_id": zone.zone_id,
                "score": priority_score,
                "risk": zone.risk_score,
                "pop": zone.population
            })
            

        scored_zones.sort(key=lambda x: x["score"], reverse=True)
        
        shelters_left = payload.available_shelters
        boats_left = payload.available_boats
        deployment_matrix = []
        

        for zone in scored_zones:

            needed_shelters = int((zone["pop"] / 50) * zone["risk"])
            needed_boats = int((zone["pop"] / 500) * zone["risk"])
            

            allocated_shelters = min(needed_shelters, shelters_left)
            allocated_boats = min(needed_boats, boats_left)
            
            shelters_left -= allocated_shelters
            boats_left -= allocated_boats
            
            deployment_matrix.append({
                "zone_id": zone["zone_id"],
                "priority_rank": round(zone["score"], 2),
                "allocated_shelters": allocated_shelters,
                "allocated_boats": allocated_boats,
                "unmet_shelter_need": needed_shelters - allocated_shelters,
                "unmet_boat_need": needed_boats - allocated_boats
            })
            

        return {
            "status": "success",
            "constraint_mode": payload.constraint_mode,
            "remaining_inventory": {
                "shelters": shelters_left,
                "boats": boats_left
            },
            "deployment_matrix": deployment_matrix
        }
    except Exception as e:

        raise HTTPException(status_code=500, detail=f"Allocation engine failed: {str(e)}")