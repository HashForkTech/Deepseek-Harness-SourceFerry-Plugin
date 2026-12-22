# V1.0

Compatible with DeepSeek Harness `^0.3.0-rc.3` (tested on `0.3.0-rc.3`; peer dependencies pinned to `0.3.0-rc.3`).

Two independently switchable DeepSeek Harness plugins send web search and rendered page fetch requests to the SourceFerry Gateway.

- Callable tools: `SourceFerry_search` and `SourceFerry_fetch`, with the `SourceFerry` profile.
- One-command installation for Windows, Linux, macOS and WSL, with hidden token input and gateway verification.
- Installation asks whether to disable DSH's native `web_search` and `web_fetch` tools; the default answer is No, and unattended installs use `--disable-native` or `--keep-native`.
- Locked dependencies, private credential storage, permanent runtime paths and a generated launcher.
- Selective uninstall removes only SourceFerry entries and files, preserving other plugins, settings and later user changes.
- Uninstall restores native search/fetch settings disabled by SourceFerry where the current value still matches what SourceFerry wrote; later user edits are preserved.
- Native web preferences are restored field by field only when the current value still matches the installer-written value.
- Uninstall preview and recovery for changes made by the current operation.

Download and extract the ZIP, then follow [README.md](README.md). The adjacent SHA-256 file verifies the package.
