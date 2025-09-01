from fastapi import FastAPI
from pydantic import BaseModel
from typing import Literal
import numpy as np
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081"],  # React app origin
    allow_credentials=True,
    allow_methods=["*"],  # allow all methods like POST, GET, etc.
    allow_headers=["*"],  # allow all headers
)


# Heuristic weights
WEIGHTS = {
    'num_farmers':       0.15,
    'n_crops':           0.10,
    'water_res':         0.05,
    'avg_land_farmer':   0.15,
    'avail_machines':    0.15,
    'n_neigh_vil':       0.15,
    'grow_veg':          0.10,
    'acres_crop':        0.15,
}

MAX_VALUES = {
    'num_farmers':      600,
    'n_crops':            5,
    'water_res':          2,  # Good = 2
    'avg_land_farmer':    7.0,
    'avail_machines':    12,
    'n_neigh_vil':       15,
    'grow_veg':           1,
    'acres_crop':      5000,
}

WATER_ENC = {'Poor': 0, 'Average': 1, 'Good': 2}


# Pydantic model for validation
class VillageData(BaseModel):
    num_farmers: int
    n_crops: int
    water_res: Literal['Poor', 'Average', 'Good']
    avg_land_farmer: float
    avail_machines: int
    n_neigh_vil: int
    grow_veg: Literal[0, 1]
    acres_crop: float


# Scoring function
def compute_promise_pct(v: dict) -> float:
    score = 0.0

    for key in ['num_farmers', 'n_crops', 'avg_land_farmer', 'n_neigh_vil', 'acres_crop']:
        norm = min(v[key] / MAX_VALUES[key], 1.0)
        score += WEIGHTS[key] * norm

    wval = WATER_ENC.get(v['water_res'], 1)
    score += WEIGHTS['water_res'] * (wval / MAX_VALUES['water_res'])

    inv = 1 - min(v['avail_machines'] / MAX_VALUES['avail_machines'], 1.0)
    score += WEIGHTS['avail_machines'] * inv

    score += WEIGHTS['grow_veg'] * (1.0 if v['grow_veg'] else 0.0)

    return round(score * 100, 1)


# FastAPI route
@app.post("/village-promise")
def get_village_promise(data: VillageData):
    result = compute_promise_pct(data.dict())
    return {
        "promise_score": result,
        "promise_with_offset": result + 10  # as per your example print
    }
