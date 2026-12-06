# 3D Visualization & Scientific Rendering

## Three.js 3D Ecosystem

The 3D visualization layer provides real-time observational capability for the entire fly population and detailed single-specimen telemetry.

### Visual Components
1. **Arena Boundary**: Bounded 3D scientific volume with ambient light and floor coordinate grid.
2. **Fly Rendering**:
   - Distinct anatomical body: thorax, head, abdomen, and oscillating wings.
   - Wing oscillation frequency reflects real-time physical wing motor output.
   - Heading vector points strictly along velocity direction.
3. **Internal State Color Shading**:
   - `Green (#10b981)`: Calm state.
   - `Yellow (#eab308)`: Elevated urgency.
   - `Orange (#f97316)`: Panic / emergency burst.
   - `Red (#ef4444)`: Terminal instability.
   - `Grey (#6b7280)`: Deceased / exploded.
4. **Flight Trails**:
   - Spline or polyline trail showing recent trajectory coordinates of flies.
5. **Terminal Explosion Particles**:
   - Dynamic spark and shockwave particle expansion at the exact coordinate of death.
6. **Food & Obstacles**:
   - Glowing nutrient zones with scent plume volume halos.
   - Physical obstacles (cylinders, spheres, boxes) rendered with collision boundaries.

### UI Panels
- **TopBar**: Play/Pause, Reset, Speed controls, Live Population counter, Generation tracker, WebSocket connection indicator.
- **Sidebar**: View mode switcher (Simulation 3D, Fly Inspector, Evolution Analytics, Genealogy Explorer, Environment Events, Settings).
- **Inspectors**:
  - Live 3D specimen telemetry.
  - Genetic breakdown with allele origin indicators (Parent A vs B).
  - Neural controller & neuropil activation bars.
