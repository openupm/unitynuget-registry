> Please verify these requirements before submitting a package to `registry.json`:
> - [ ] NuGet package link: https://www.nuget.org/packages/XXX
> - [ ] Has at least one non-preview version (for example `1.0.0`, not only `1.0.0-preview.1`)
> - [ ] Targets `.NETStandard2.0` (or `.NETStandard2.1` / supported native libraries)
> - [ ] `version` is at least the lowest compatible `.NETStandard2.0` version
> - [ ] Tested in the Unity Editor and Unity standalone player
> - [ ] All non-`.NETStandard2.0` transitive NuGet dependencies are already in `registry.json` or added in this PR
> - [ ] Keys in `registry.json` remain sorted alphabetically (case-insensitive)
