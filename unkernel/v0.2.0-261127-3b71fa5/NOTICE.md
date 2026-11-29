# alpine.erofs — where it comes from

An unmodified copy of `alpine.erofs` from unkernel's release
[v0.2.0-261127-3b71fa5](https://github.com/pithings/unkernel/releases/tag/v0.2.0-261127-3b71fa5)
(sha256 `2b4d5ce3a4eaec57d772bce26d15647b1fd9fd48d52eeb2563b3a1bd66735115`, as listed in that release's `distros.json`).
It is Alpine Linux 3.24.4 packaged by the [unkernel](https://github.com/pithings/unkernel) project (MIT); the software inside
keeps its own licences (see Alpine Linux and unkernel's `THIRD-PARTY.md`).

GlassBox serves it from its own site because unkernel's download mirror now answers only pages on unkernel.dev and
localhost, and GitHub's release downloads send no CORS headers, so no other site could start Linux. Unkernel reads it with
HTTP Range requests, which Vercel serves. Update it together with `UK46_VER` and check the sha256 against the new release.
