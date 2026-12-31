# Original Blender audit

Counts refer to imported GLB objects before procedural reconstruction. Active counts objects mapped into visible service groups. Islands count connected pieces after merging equal vertex positions within each object. Neither is a mechanical bill of materials. See [credits and sources](../Credits.txt). Each row links to the original inspection data.

Run npm run build then blender --background --factory-startup --python memory/audit/inspect.py from the root in a disposable checkout. It resets the scene, checks packaged bytes and overwrites these reports. groups.json holds the historical part mappings.

Machine | Objects | Unique mesh data | Active | Groups | Bones | Islands | Origins | Triangles
---|---:|---:|---:|---:|---:|---:|---:|---:
[ac](audit/ac.json) | 40 | 40 | 40 | 6 | 0 | 75 | 14 | 42876
[bike](audit/bike.json) | 68 | 68 | 67 | 67 | 0 | 68 | 61 | 18660
[cnc](audit/cnc.json) | 15 | 15 | 15 | 7 | 0 | 80 | 2 | 173760
[compressor](audit/compressor.json) | 12 | 12 | 12 | 5 | 0 | 42 | 1 | 19050
[diesel](audit/diesel.json) | 245 | 245 | 245 | 7 | 0 | 245 | 245 | 37740
[ev](audit/ev.json) | 115 | 115 | 115 | 4 | 0 | 115 | 1 | 131334
[gearbox](audit/gearbox.json) | 142 | 142 | 142 | 8 | 0 | 269 | 1 | 382906
[hydraulics](audit/hydraulics.json) | 2 | 2 | 2 | 2 | 0 | 18 | 2 | 3528
[jet](audit/jet.json) | 44 | 44 | 44 | 14 | 0 | 2289 | 1 | 422128
[lathe](audit/lathe.json) | 65 | 65 | 65 | 8 | 0 | 69 | 35 | 115437
[motor](audit/motor.json) | 6 | 6 | 6 | 6 | 0 | 17 | 6 | 35949
[pump](audit/pump.json) | 28 | 28 | 26 | 26 | 0 | 35 | 24 | 15140
[robot](audit/robot.json) | 2 | 2 | 1 | 1 | 11 | 117 | 1 | 13856
[solar](audit/solar.json) | 3 | 3 | 3 | 3 | 0 | 4 | 1 | 14948
[transformer](audit/transformer.json) | 38 | 38 | 38 | 6 | 0 | 830 | 1 | 29866
[wind](audit/wind.json) | 33 | 33 | 11 | 6 | 0 | 57 | 18 | 74868
