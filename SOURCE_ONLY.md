# Source-only snapshot

This directory contains a snapshot of the ToC source code, text data, tools,
tests and documentation. It does not include the original Git history.

Individual artwork files, Vassal originals, PDF documents, local databases
and caches are excluded by `.gitignore`. Runtime artwork and cover images
are supplied in a separately shared, Git-ignored local ZIP.

Unpack the runtime ZIP before running the game or deploying the module.
Asset preparation tools and source-validation tests still require the omitted
Vassal/PDF resources separately. References to those files have been retained.

The Git-ignored runtime ZIP restores the images at their original paths. See
[LOCAL_RESOURCES.md](LOCAL_RESOURCES.md) for unpacking instructions.

This snapshot does not include the original development repository's history.
