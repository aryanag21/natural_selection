"""REST API Router for Simulation Controls, Inspection, and Persistence.
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any, List, Optional
from backend.simulation_manager import SimulationManager
from backend.schemas import (
    SpeedControlRequest,
    EnvironmentalEventRequest,
    SaveExperimentRequest,
    ConfigUpdateRequest,
    CommandResponse
)

router = APIRouter(prefix="/api")

@router.post("/simulation/start", response_model=CommandResponse)
async def start_simulation():
    manager = SimulationManager.get_instance()
    await manager.start_loop()
    manager.resume()
    return CommandResponse(success=True, message="Simulation started")

@router.post("/simulation/pause", response_model=CommandResponse)
async def pause_simulation():
    manager = SimulationManager.get_instance()
    manager.pause()
    return CommandResponse(success=True, message="Simulation paused")

@router.post("/simulation/resume", response_model=CommandResponse)
async def resume_simulation():
    manager = SimulationManager.get_instance()
    manager.resume()
    return CommandResponse(success=True, message="Simulation resumed")

@router.post("/simulation/reset", response_model=CommandResponse)
async def reset_simulation():
    manager = SimulationManager.get_instance()
    manager.reset()
    return CommandResponse(success=True, message="Simulation reset to initial state")

@router.post("/simulation/speed", response_model=CommandResponse)
async def set_speed(req: SpeedControlRequest):
    manager = SimulationManager.get_instance()
    manager.set_speed(req.multiplier)
    return CommandResponse(success=True, message=f"Speed set to {req.multiplier}x")

@router.get("/simulation/state")
async def get_simulation_state():
    manager = SimulationManager.get_instance()
    return manager.engine.get_current_frame().to_dict()

@router.get("/simulation/flies/{fly_id}")
async def get_fly(fly_id: str):
    manager = SimulationManager.get_instance()
    details = manager.get_fly(fly_id)
    if not details:
        raise HTTPException(status_code=404, detail="Fly not found")
    return details

@router.get("/simulation/statistics")
async def get_statistics():
    manager = SimulationManager.get_instance()
    return manager.engine.latest_metrics

@router.get("/genealogy/tree")
async def get_genealogy_tree(fly_id: Optional[str] = Query(None)):
    manager = SimulationManager.get_instance()
    if fly_id:
        tree = manager.engine.genealogy.get_family_tree(fly_id)
        if not tree:
            raise HTTPException(status_code=404, detail="Genealogy node not found")
        return tree
    # Return overview of all registered records summary
    records_list = list(manager.engine.genealogy.records.values())
    return {
        "total_records": len(records_list),
        "recent_records": [
            r.to_dict() for r in list(reversed(records_list[-150:]))
        ]
    }

@router.get("/genealogy/{fly_id}")
async def get_fly_genealogy(fly_id: str):
    manager = SimulationManager.get_instance()
    tree = manager.engine.genealogy.get_family_tree(fly_id)
    if not tree:
        raise HTTPException(status_code=404, detail="Fly ancestry not found")
    return tree

@router.post("/environment/event", response_model=CommandResponse)
async def trigger_event(req: EnvironmentalEventRequest):
    manager = SimulationManager.get_instance()
    event_data = manager.trigger_event(req.event_type, req.duration, req.intensity)
    return CommandResponse(success=True, message=f"Triggered {req.event_type}", data=event_data)

@router.get("/simulation/events")
async def get_events(limit: int = 50):
    manager = SimulationManager.get_instance()
    events = manager.engine.events_log[-limit:] if hasattr(manager.engine, "events_log") else []
    return {"events": list(reversed(events))}

@router.get("/config")
async def get_config():
    manager = SimulationManager.get_instance()
    return {
        "simulation": manager.engine.sim_config,
        "genetics": manager.engine.gen_config,
        "environment": manager.engine.env_config
    }

@router.post("/config", response_model=CommandResponse)
async def update_config(req: ConfigUpdateRequest):
    manager = SimulationManager.get_instance()
    requires_reset = False
    applied_changes = []

    if req.simulation:
        for k, v in req.simulation.items():
            if k in ("initial_population", "random_seed"):
                requires_reset = True
            manager.engine.sim_config[k] = v
            applied_changes.append(f"simulation.{k}")
            if k == "speed_multiplier":
                manager.engine.set_speed(float(v))
            elif k == "carrying_capacity" or k == "maximum_population":
                manager.engine.pop_manager.carrying_capacity = int(v)

    if req.genetics:
        for k, v in req.genetics.items():
            manager.engine.gen_config[k] = v
            applied_changes.append(f"genetics.{k}")
        manager.engine.pop_manager.config.update(req.genetics)

    if req.environment:
        for k, v in req.environment.items():
            manager.engine.env_config[k] = v
            applied_changes.append(f"environment.{k}")

    # Re-merge configs
    manager.engine.merged_config = {**manager.engine.sim_config, **manager.engine.gen_config}

    msg = f"Updated settings: {', '.join(applied_changes)}."
    if requires_reset:
        msg += " Note: Some structural parameters (e.g. initial population/seed) require simulation reset to take full effect."

    return CommandResponse(success=True, message=msg, data={"requires_reset": requires_reset})

@router.post("/experiments/save", response_model=CommandResponse)
async def save_experiment(req: SaveExperimentRequest):
    manager = SimulationManager.get_instance()
    exp_id = f"exp_{req.name.lower().replace(' ', '_')}"
    manager.db.save_experiment(
        exp_id=exp_id,
        name=req.name,
        config=manager.engine.sim_config,
        ticks=manager.engine.clock.tick_count,
        sim_time=manager.engine.clock.sim_time
    )
    return CommandResponse(success=True, message="Experiment saved", data={"experiment_id": exp_id})

@router.get("/experiments")
async def list_experiments():
    manager = SimulationManager.get_instance()
    return manager.db.list_experiments()
