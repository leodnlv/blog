---
title: Introducing Tiny
description: A minimalist, content-first publishing theme for Astro.
published: 2026-06-01
tags: [publishing, notes]
meta:
  topic: Publishing
---

Tiny is built around an old idea: a publishing space where writing is the
point, not the platform around it.

There's no analytics dashboard, no comment system, and no algorithmic feed
deciding what gets seen first. Posts are listed in the order they were
written, and that's the whole sorting mechanism.

## Why build a minimal blog theme

Most publishing software optimizes for things personal writing doesn't need —
multi-author workflows, heavy plugin ecosystems, complex admin panels. Every one of those
is a dependency, and every dependency is something that can break, go
unmaintained, or quietly change how the site behaves.

Tiny takes a restrained approach:

- Pages are generated once, at build time, and served as plain static files.
- There is no database and no server-rendered request path.
- The CSS is small enough to read in one sitting.
- JavaScript is used only where the browser genuinely can't do the job.

None of this is an extreme technical statement. It's just what happens when you
optimize for the site still working the same way in five years.

## What to expect

Posts here will mostly be about software, the web, typography, and the practice of
publishing on it. Some will be short, some longer, and a few will wander off
topic entirely — that's the joy of independent web publishing.

If you're curious how the site itself works, the [colophon](/colophon) has
the details, or read [[On Intentional Software]] and [[tools-we-shape|Tools We Shape and Tools That Shape Us]]
for the philosophy behind the build.
