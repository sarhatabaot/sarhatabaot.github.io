---
title: "Making Sky Catalogues Easier to Use: My Work on catsHTM"
date: 2026-12-12
slug: making-sky-catalogues-easier-to-use
excerpt: "How a slow catalogue lookup in CAST led me to spatial indexing, modernising the catsHTM Python client, and rethinking how astronomical catalogues are stored, fetched, and searched."
---

> **Storage figure to verify:** Current public sources disagree. The catsHTM Python repository and PyPI description state about **1.6 TB**, while the AstroPack documentation and wiki state about **2.1 TB**. My local note says our deployment has around 12 catalogues and takes about **3 TB**, but I have not yet verified that measurement. These may refer to different catalogue sets or versions. Before publishing, measure the actual deployment and record which catalogues and versions it contains.

## The problem: finding the same object in different surveys

As part of my work at the Weizmann Astrophysical Observatory (WAO), including work on tools for the ULTRASAT project, I was introduced to a way of organising data about the sky called the **Hierarchical Triangular Mesh**, or **HTM**. Astronomical surveys observe overlapping parts of the sky and record objects such as stars and galaxies. A common task is to ask whether an object found in one survey also appears in another. This is called **cross-matching**: compare sky positions, usually within some angular distance, and identify likely counterparts.

A simple approach is to download a catalogue and compare every input object against every catalogue row. That can work for a small catalogue, but becomes wasteful when the catalogue has millions or billions of sources. Querying a remote service for every object can also add network latency and make a workflow depend on that service being reachable.

The team uses catsHTM to keep prepared catalogues available locally and search them efficiently. The original catsHTM paper describes a collection of catalogues stored in HDF5 files and partitioned by HTM, with cone searches that can return results in milliseconds for the intended use cases [Soumagnac & Ofek, 2018](https://arxiv.org/abs/1805.02666).

## HTM in a nutshell

HTM is a way to divide the surface of a sphere into a hierarchy of triangular regions. That makes it a natural fit for the celestial sphere: each point in the sky can be assigned to a small region, and a search can first identify which regions might contain the answer.

The hierarchy starts with eight spherical triangles: the eight faces of an octahedron whose six vertices lie where the coordinate axes meet the unit sphere. Each edge is a great-circle segment. To subdivide a parent trixel, HTM adds a vertex at the spherical midpoint of each edge. In vector form, that means adding the two endpoint unit vectors and normalising the result back onto the unit sphere. Connecting the three new vertices produces four children. Repeating the construction makes the regions progressively finer, although trixels at the same depth are similar rather than exactly equal in area.

HTM calls each spherical triangle a **trixel**. A trixel's name records its path through the hierarchy: each subdivision appends a digit from 0 to 3 to the parent's name. The corner children are numbered 0, 1, and 2 according to the parent vertex they retain; the central child is numbered 3.

<figure class="editorial-figure editorial-figure--wide">
  <div class="editorial-figure__viewport" tabindex="0" aria-label="Scrollable HTM subdivision diagram">
    <img src="/images/blog/catshtm/htm-subdivision.svg" alt="The HTM construction: four northern and four southern base trixels, the normalized edge-midpoint equations used to divide a parent into children 0 through 3, and an example of child names being appended to parent N2." width="1200" height="650" />
  </div>
  <figcaption>The construction follows equations 2.3–2.5 and Figure 2 in <a href="https://arxiv.org/abs/cs/0701164">Szalay et al. (2007)</a>. The middle panel is a planar drawing of the topology; the actual vertices lie on the unit sphere and every edge is a great-circle segment. In the paper's convention, the eight base trixels are at depth 1.</figcaption>
</figure>

For a positional search, the software finds the trixels intersecting the requested region, reads the catalogue rows in those trixels, and then applies the exact distance check. HTM therefore narrows down the candidates; it does not mean that every source in a selected triangle is automatically a match.

This hierarchy is the indexing idea. catsHTM adds a storage layout around it: catalogue rows are placed in HDF5 datasets associated with trixels, and index data helps locate relevant partitions. Instead of loading a full catalogue into memory for each query, software can identify and read only the files or datasets needed for the region. The 2018 paper describes catalogues grouped into HDF5 files, with a separate index file and metadata for each catalogue.

The original HTM paper is [“Indexing the Sphere with the Hierarchical Triangular Mesh”](https://arxiv.org/pdf/cs/0701164). It describes HTM as a recursive, quad-tree-like spatial index for searches across a wide range of scales, from small sky regions to large portions of the sphere [Szalay et al., 2007](https://arxiv.org/abs/cs/0701164).

## From a large file to a spatially indexed catalogue

Before I worked on catsHTM, I was working on [CAST](https://github.com/erezimm/CAST). CAST used the GLADE+ galaxy catalogue for galaxy cross-matching. The full GLADE+ file is about **6 GB**. CAST lightly modified it and served it through the TOM Toolkit Django application. Its association code then loaded the catalogue into memory and searched it there.

The first improvement was understanding how the catalogue was being used and changing CAST so it could download the catalogue on first use instead of requiring someone to place a copy in a particular local location. CAST made a light modification to the catalogue and served it through the TOM Toolkit Django application. This made setup easier, but it still meant downloading and loading the whole catalogue even when a request concerned only a small patch of sky. I had the catalogue's size wrong in my original notes: it is about 6 GB, not 1.3 GB. The relevant CAST implementation is [`gal_association.py`](https://github.com/erezimm/CAST/blob/main/candidates/gal_association.py).

catsHTM offered a different way to approach the problem: organise the catalogue spatially, then access only the partitions relevant to a query. I wanted to use that approach in CAST and in another in-house tool for ULTRASAT, which serves a similar role to CAST.

## Modernising the Python client

A Python package for catsHTM already existed, but it did not fit the modern Python tooling and workflows I wanted to use. The MATLAB implementation in [AstroPack](https://github.com/EranOfek/AstroPack/tree/main/matlab/astro/%40catsHTM) continued to evolve, while the Python client I found appeared to have stopped receiving updates around the time of the 2018 paper.

I forked the Python project and moved it to modern packaging and development tools. The current project metadata identifies Python 3.12 or newer and `uv`-based tooling. I split the original large Python module into smaller modules while preserving its public API, added a pluggable catalogue registry, made the MATLAB `.mat` column map optional for configured catalogues, added on-demand and bulk downloading, and updated the documentation. The original Python implementation had no tests. I added a test suite: it now includes offline tests using synthetic HDF5 catalogues, plus an opt-in end-to-end check against GLADE+. I published the package on PyPI as `catsHTM-py`.

<figure class="editorial-figure editorial-figure--wide">
  <div class="editorial-figure__viewport" tabindex="0" aria-label="Scrollable comparison of the catsHTM Python client before and after my work">
    <img src="/images/blog/catshtm/modernising-catshtm.svg" alt="Three-column comparison of the initial CAST and Python-client friction, the packaging, data-access, configuration, and testing work I completed, and the resulting catsHTM-py workflow." width="1200" height="660" />
  </div>
  <figcaption>The two starting problems, the work I did, and the resulting workflow. This distinguishes the existing HTM and catsHTM design from my changes to the Python client.</figcaption>
</figure>

One feature I wanted was **on-demand, or lazy, catalogue access**. Instead of downloading a whole catalogue up front, the client identifies the catalogue index and the HDF5 file or files containing the trixels needed for a query, then fetches only those. The current documentation describes this as a few megabytes per query, depending on the region and catalogue. Downloaded files are cached locally, so a later query that needs them can use the cache instead of contacting the public catalogue host again. The fetch path is atomic and retrying, and whole-catalogue downloads can be resumed for users who want an offline or local copy. The first query for an uncached file still depends on the configured host being reachable.

The client can also be pointed at a catalogue storage location. Since I can reach the internal service hosting WAO's catsHTM catalogues, there is no reason for my client to download another copy from the public host. It can use the internal location directly, and cache files it has already needed. The same capability means another user can host a catsHTM catalogue set themselves and configure clients on their network to use it. In other words, the client and the catalogue storage do not have to live on the same machine, and every application does not need its own full catalogue copy.

<figure class="editorial-figure editorial-figure--wide">
  <div class="editorial-figure__viewport" tabindex="0" aria-label="Scrollable diagram of an on-demand catsHTM query">
    <img src="/images/blog/catshtm/query-path.svg" alt="An on-demand query moving from a sky position through HTM coverage and the catalogue index, using cached files when present or a configured catalogue source on a cache miss, before an exact angular check returns matches." width="1200" height="600" />
  </div>
  <figcaption>A query reads only the relevant HDF5 partitions. The configured catalogue source is contacted on a cache miss; candidate rows still undergo an exact angular-distance check.</figcaption>
</figure>

## What the performance results show

The performance page is useful because it describes two different workloads that are easy to conflate. For an individual **cone search**—find catalogue objects within a radius of one sky position—the catsHTM documentation reports typical retrieval times of roughly **2–4 milliseconds** for a 10-arcsecond search using the MATLAB tools. The catsHTM paper similarly describes cone searches taking a few milliseconds across search radii from a few arcseconds to degrees. These figures describe a query against an available local catalogue; they do not include the first-time download of an uncached HDF5 file.

The page's on-demand mode changes the startup and transfer cost rather than the underlying spatial search: the client fetches the index and only the trixel file or files needed for the query. Its documentation describes this as a few megabytes per query, with subsequent access served from the local cache. So a first query can take longer when it needs network transfer, while repeated queries that reuse cached files avoid that download. Bulk download is available when predictable offline access matters more than minimizing initial transfer.

The performance page also contrasts this approach with a full-catalogue in-memory scan such as the earlier CAST path. The important practical distinction is that the HTM layout avoids reading and checking every catalogue row for a small positional query: it narrows the candidate set to nearby trixels, then applies the positional match. That is why it can reduce memory and data access for targeted queries. It is not a claim that every workload becomes faster by the same factor; large-area searches, cold-cache network access, and whole-catalogue cross-matches have different costs.

> **Benchmark caveat:** I have not found a directly comparable before/after measurement for CAST, using the same GLADE+ version, hardware, query set, and warm/cold cache conditions. The published millisecond figures are useful context, but I should not present them as measured performance gains from my fork.

| Workload | What the page reports or implies | What the number excludes |
|---|---|---|
| Local 10-arcsecond cone search | About 2–4 ms in the MATLAB documentation | First-time network download; this is not a CAST before/after result |
| On-demand cone search | Fetches the index and covering trixel file(s), described as a few MB per query | Timing varies with network, cache state, catalogue, and region |
| Repeated search using cached files | Reuses already downloaded files instead of contacting the public host again | Cache misses still require the configured storage host |
| Full cross-match / broad-area work | Can involve many trixels and much more data than one cone search | Not comparable to a small positional query |

## Packaging it for other users

Once the Python client was usable in our own applications, I published it as **catsHTM-py** on PyPI so other people could install it without cloning my fork. The package now covers the user-facing operations I set out to support, including cone searches, cross-matching, catalogue configuration, on-demand fetching, and full-catalogue downloads. I believe the implementation work is complete for this scope, but that is not the same as having validated every catalogue. I also implemented catalogue creation and support for multiple data sources. Multiple sources matter when a user wants to combine the public catalogues with private catalogues produced by their own survey. The client can present these through one consistent interface while allowing the user to configure where a catalogue is stored and fetched. I still need to test the implementation against all catalogues offered by the official catsHTM site. Until that validation is complete, I cannot safely claim that every catalogue works or that the package is ready for every use case.

## What I learned—and what is still in progress

This work started with an application-level problem: a large catalogue was being handled as one large file. Following that problem led me to a spatial indexing scheme, then to a Python package that needed maintenance, and finally to questions about how catalogues should be built, hosted, cached, and combined. The practical lesson for me is that a fast lookup is not only an algorithm. It also depends on the catalogue layout, file access, deployment location, caching behaviour, and what the application does when data are missing. Writing these parts down has helped me see the system as a whole—and gives me a clearer way to explain it to the people who use or maintain it.

The remaining work is validation: exercise the implementation against the full official catalogue set, since catalogues may differ in their metadata, columns, and file layout. Passing the existing synthetic tests and a GLADE+ end-to-end check does not establish that every official catalogue works.

## References and project links

- Szalay, A. S. et al. (2007), [“Indexing the Sphere with the Hierarchical Triangular Mesh”](https://arxiv.org/abs/cs/0701164).
- Soumagnac, M. T. & Ofek, E. (2018), [“catsHTM: A Tool for Fast Accessing and Cross-Matching Large Astronomical Catalogs”](https://arxiv.org/abs/1805.02666).
- [catsHTM MATLAB implementation in AstroPack](https://github.com/EranOfek/AstroPack/tree/main/matlab/astro/%40catsHTM).
- [CAST](https://github.com/erezimm/CAST).
- [catsHTM-py on PyPI](https://pypi.org/project/catshtm-py/).

---

## Questions to resolve in the next pass

1. **Storage figure:** What is the current deployment's actual size, and how many catalogues does it include? We have an unverified note of about 3 TB for roughly 12 catalogues. Public descriptions currently disagree: catsHTM GitHub/PyPI say about 1.6 TB, while AstroPack docs/wiki say about 2.1 TB. These might refer to different catalogues or versions.
2. **Catalog validation:** Keep this as a release caveat until each catalogue listed by the official catsHTM site has been tested.
