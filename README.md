# UnityNuGet Registry

This repository hosts the curated package catalog (`registry.json`) for OpenUPM's hosted [UnityNuGet](https://unitynuget-registry.openupm.com) registry (`org.nuget.*`), powered by [`bdovaz/UnityNuGet`](https://github.com/bdovaz/UnityNuGet).

## Adding a NuGet Package

Submit a pull request updating `registry.json` while following these rules:

- The package must have non-preview versions on NuGet (for example `1.0.0`, not only `1.0.0-preview.1`).
- Managed assemblies must target `.NETStandard2.0` (and optionally `.NETStandard2.1`). Packages without managed assemblies are supported only if they include compatible dependencies or supported native libraries.
- `version` must be at least the earliest `.NETStandard2.0`-compatible version (`>=`) unless an analyzer (`"analyzer": true`) or ignored entry (`"ignore": true`) is being added.
- Do not add assemblies already included in `.NETStandard2.0`.
- Keep keys in `registry.json` sorted alphabetically (case-insensitive) with no duplicate keys.
- All transitive NuGet dependencies not included in `.NETStandard2.0` must also be listed in `registry.json`. If a dependency is missing, add it in the same pull request.

Existing entries in `registry.json` are kept for backward compatibility with already-published `org.nuget.*` versions. Pull requests that only add new entries and pass CI validation can be merged automatically; pull requests that modify or remove existing entries require maintainer review.

## Local Validation

Install [`UnityNuGet.Tool`](https://www.nuget.org/packages/UnityNuGet.Tool) (.NET 11):

```bash
dotnet tool install -g UnityNuGet.Tool
```

Run static checks across `registry.json`:

```bash
unityNuGet validate registry.json
```

Validate and test-convert specific added or modified packages against the full `registry.json` dependency graph:

```bash
unityNuGet validate registry.json --package Your.Package.Id --package Its.Dependency.Id
```

Run repository script tests:

```bash
npm test
```

## Related Projects

- [`bdovaz/UnityNuGet`](https://github.com/bdovaz/UnityNuGet): NuGet-to-UPM converter, server, and `UnityNuGet.Tool`.
- [`openupm/openupm`](https://github.com/openupm/openupm): OpenUPM curated UPM package list.
- [OpenUPM UnityNuGet Docs](https://openupm.com/nuget/): Using `https://unitynuget-registry.openupm.com` in Unity.
