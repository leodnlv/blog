---
layout: ../../layouts/MarkdownPostLayout.astro
title: "Tenancy Models for Agencies in B2B SaaS"
pubDate: "2026-12-15"
tags: ["software"]
description: "What happens when the people using your product aren't the people paying for it?"
---

**Disclaimer**: Yes this is written by AI, but me (human) came up with the idea and carefully curated AI to keep it focused. Now back to the topic.

Most B2B SaaS products start with a simple assumption: a customer signs up, gets a workspace, and invites their colleagues. One company, one tenant, one bill. The people inside the tenant all work for the company that pays for it.

That assumption holds until the first agency shows up.

Agencies do work for other companies. When they adopt your product, the company that pays, the company whose content lives in the tenant, and the people who log in can be three different parties. Some of those people work in several tenants at once. Some of them should lose access the day a contract ends, and nobody in your product will know that a contract ended.

None of this is rare. Marketing, design, staffing, software development, accounting and legal work are routinely outsourced. If your product sells to businesses, some of your customers are already agencies, or are already working with one inside your product. The question is whether your data model knows about it.

This article has two parts. The first is for everyone: product managers, founders, sales and support. It describes four ways agencies end up using a product and what each one means for billing, access and data ownership. The second is for engineers. It shows a PostgreSQL schema that can represent all four, and why that matters more than picking the right one up front.

---

## Part 1: Four ways to fit an agency in

### A few terms

- **Agency**: a business that does specialized work, such as marketing, design or development, on behalf of other companies.
- **Client**: a business that hires an agency, to grow revenue, build trust, get recognition, or simply because it doesn't want to staff that work in-house.
- **Tenant**: the unit in your product that keeps one customer's data separate from another's. Depending on the product it's called a workspace, account, organization, company or project.
- **Multi-tenant SaaS application**: a single deployment of software that serves many customers, where each customer's data is isolated from the others even though they share the same application and, usually, the same database.

The tension in this article comes from the fact that "tenant" and "customer" stop meaning the same thing once agencies are involved.

In the first three options, the agency is your customer:

- Companies Foo and Bar work with the agency, not with your product.
- Foo and Bar, and their employees, may not even know the agency uses your product.
- Almost every user is an agency employee.
- The agency decides whether your product's cost shows up in what it charges its clients.

This is common with design and creative agencies, which produce work in their own tools and deliver the result. What differs between the three is how the agency keeps its clients apart, and how much your product knows about it.

### Option 1: The agency creates one tenant for all clients

![Option 1 – One tenant for all clients](/images/posts/tenancy/option-1.png)

The agency puts every client into a single tenant and separates them with folders, tags or naming conventions. It's the least admin for the agency: one contract, one bill, one member list. To your product it looks like one ordinary customer, and it has no idea who the agency's clients are.

It's also the setup most likely to end in a data leak. Your product's isolation stops at the tenant boundary, and everything inside a tenant is one customer's data as far as the system is concerned:

- Search, activity feeds, reports and exports return results across all clients.
- A freelancer hired for one client's project can usually see every other client's work.
- One mis-shared folder or wrong tag, and Bar's unreleased campaign is in front of the people working on Foo.
- When a client leaves the agency and wants its content back, or asks for it to be deleted, someone has to pick it out by hand and hope nothing was missed.

If you see agencies doing this, it's a sign your product makes multiple tenants too painful to manage. Fix that pain rather than hoping agencies will tolerate it.

### Option 2: The agency creates a tenant per client

![Option 2 – One tenant per client](/images/posts/tenancy/option-2.png)

Your product has no concept of an agency, so the agency fakes one: it creates a separate tenant for each client and invites its own staff into each one.

- Each client's content is isolated by your product itself, not by folder discipline.
- "Agency tenant for Company Foo" is just a name the agency chose. Your product has no concept of an agency that owns several tenants, so to it Foo's tenant is just another standalone tenant. Nothing links it to Bar's tenant or to the agency, except that some of the same people are members of both.
- The agency pays for each tenant separately, and your product has no way of knowing those bills come from the same company.
- People who work across clients, typically managers, have to be invited into every tenant one by one, and removed from every one of them when they leave the agency.

This is far safer than Option 1, but every cross-client task lands on the agency: onboarding a new hire into ten tenants, offboarding a leaver from ten tenants, comparing results across clients. That friction is what pushes agencies toward Option 1, and it's what Option 3 is built to remove.

### Option 3: The agency is a supertenant with a tenant per client

![Option 3 – Agency as a supertenant](/images/posts/tenancy/option-3.png)

Your product knows about agencies explicitly. The agency gets its own account, the supertenant, and creates a tenant under it for each client. It's Option 2 with the missing link put back.

- Each client's content is still isolated in its own tenant.
- Agency admins manage people across all client tenants from one place, and decide per person which clients they work on. A new hire can be given Foo but deliberately kept out of Bar, and can manage Foo's tenant without any say over Bar's. When someone leaves the agency, they lose access to every client tenant they had in one step.
- The agency gets one contract and one bill, with usage broken down per client, so it can pass the cost on if it wants to.
- Your product can offer cross-client views, such as a dashboard across all of the agency's clients, without merging their data.
- When a client leaves the agency and wants to keep its work, its tenant can be handed over to it instead of exported and rebuilt.

This is the only option where your product actually understands the relationship. It's also the most work to build.

### Option 4: The client is the tenant

![Option 4 – Client as a tenant](/images/posts/tenancy/option-4.png)

Here the client is your customer. Each client signs up for your product, signs the contract and pays the bill. It then invites the agency's employees into its tenant, alongside its own staff.

- Foo and Bar sign contracts with the agency and onboard the agency's employees as if they were their own.
- Foo and Bar sign contracts with your product and get billed by it.
- The agency has no contract with your product and doesn't pay for it. The agency employees who are "lent" to clients still get access to your product.
- The agency manager is usually not invited to the Foo or Bar tenants.

Here the user base is mixed: some users are the client's employees, some are agency staff. How much access the agency staff get often depends on the contract between the client and the agency. One client gives them admin rights, another limits them to editing a single project.

This is typical for staffing agencies and software development agencies, where people are embedded in the client's team and work in the client's tools.

### Why there's no single winner

Option 1 aside, it would be convenient if one of these options were correct and the others mistakes. They aren't. Each one reflects how a particular industry works, and you don't get to choose which industries your customers come from.

The bigger problem is that a single customer moves between these options over time:

- A client that worked through an agency (Options 1 to 3) decides to bring the work in-house and wants to keep everything the agency produced. This is becoming more common: after a string of security breaches, companies are less willing to let a third party hold their data, and AI has made building and running things yourself cheaper than it has ever been. If the content lives in the agency's tenant, someone now has to move it.
- A client already using your product (Option 4) hires an agency, and the agency wants to manage its people itself instead of filing access requests.
- An agency with a dozen client tenants (Option 2 or 3) wins a client that already has a tenant of its own (Option 4), and now runs both setups at once.
- A client fires its agency. In Option 4, someone at the client has to remember every agency employee they invited and remove them one by one. The ones they forget keep access.

If your data model assumes one option, every one of these transitions becomes a support ticket, a data migration or a security incident.

### What to take from this

The point isn't to build Option 3 on day one. It's to avoid locking yourself into Option 2 or 4 by accident. Before your tenancy model sets in concrete, ask:

1. **Who owns the data in a tenant**, and is that always the same company that pays for it?
2. **Can one person belong to several tenants** with one login and one identity?
3. **When a business relationship ends, how does access end?** Is it one action, or a manual hunt?
4. **Can a tenant change owners** without copying data?
5. **Can you tell, for any user in a tenant, why they have access**: because they work there, or because an agency put them there?

If the honest answer to most of these is "we'd need a migration," Part 2 is for you.

---

## Part 2: Modelling it in PostgreSQL

The examples use PostgreSQL 14 or later. The schema is deliberately minimal so the structure is easy to see. A real product will have more columns, more roles and its own naming.

### The core idea: separate four things

Most tenancy models that break under agencies do so because they merge concepts that are only identical in the simple case:

| Concept          | Question it answers                                          |
| ---------------- | ------------------------------------------------------------ |
| **User**         | Who is this person?                                          |
| **Organization** | Which legal entity is this? Who signs and pays?              |
| **Tenant**       | Where is the data, and what's its isolation boundary?        |
| **Membership**   | Which tenants can this user access, with what role, and why? |

In the simple case, one organization owns one tenant, pays for it, and every user in it works there. Collapsing those into a single `companies` table works fine until it doesn't.

### Schema

```sql
CREATE TABLE organizations (
  id         UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  name       TEXT NOT NULL,
  kind       TEXT NOT NULL CHECK (kind IN ('client', 'agency')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id         UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  email      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE org_members (
  org_id  UUID NOT NULL REFERENCES organizations ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users ON DELETE CASCADE,
  role    TEXT NOT NULL CHECK (role IN ('admin', 'member')),
  PRIMARY KEY (org_id, user_id)
);

CREATE TABLE tenants (
  id           UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  name         TEXT NOT NULL,
  owner_org_id UUID NOT NULL REFERENCES organizations,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE memberships (
  tenant_id UUID NOT NULL REFERENCES tenants ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES users ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')),
  agency_id UUID REFERENCES organizations,
  PRIMARY KEY (tenant_id, user_id)
);
```

A few choices worth pointing out:

- **Users don't belong to a tenant.** They belong to tenants through `memberships`, so one login can work across many tenants. Agency employees need this from day one.
- **`agency_id` records why a user has access.** `NULL` means the tenant's own organization invited them. A value means an agency put them there. This one nullable column is what makes clean offboarding possible.

Every table that holds customer content carries a `tenant_id`, and nothing else about ownership:

```sql
CREATE TABLE assets (
  id         UUID PRIMARY KEY DEFAULT GEN_RANDOM_UUID(),
  tenant_id  UUID NOT NULL REFERENCES tenants ON DELETE CASCADE,
  title      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Content points at the tenant, never at an organization. That's what makes ownership changes cheap later.

### Mapping the four options onto the schema

**Option 1 – one tenant for all clients.** One tenant, owned and paid for by the agency. There's nothing to map: the schema can't separate clients inside a tenant, and shouldn't try. See the anti-pattern at the end of this part.

**Option 2 – a tenant per client.** The agency is both owner and payer of each tenant. Its clients may not exist in `organizations` at all.

```sql
INSERT INTO tenants (name, owner_org_id)
VALUES ('Foo campaigns', :agency_id),
       ('Bar campaigns', :agency_id);
```

Memberships have `agency_id = NULL`, because the owner invited its own staff.

In Part 1, nothing linked these tenants to each other. Here the shared `owner_org_id` already does, so even a product that hasn't built Option 3 yet knows both tenants belong to the same agency.

**Option 3 – the agency as a supertenant.** The rows are the same as in Option 2. What changes is behaviour: admins of the agency organization manage members in every tenant it owns, and billing can roll up by `owner_org_id`. Moving an agency from Option 2 to Option 3 is a product change, not a data migration.

**Option 4 – the client is the tenant.** The client owns and pays. Agency employees are ordinary members. If your product knows which agency they came from, record it. If it doesn't, they look like any other member, and that's exactly the Option 4 offboarding problem.

```sql
INSERT INTO tenants (name, owner_org_id)
VALUES ('Foo', :foo_id);

INSERT INTO memberships (tenant_id, user_id, role, agency_id)
VALUES (:foo_tenant_id, :foo_employee_id, 'admin', NULL),
       (:foo_tenant_id, :agency_employee_id, 'editor', :agency_id);
```

The point is that all four options are rows, not schemas. The same tables hold a single-tenant agency, an agency with a tenant per client, a supertenant and a client-owned tenant side by side, and a customer can move from one to another without a migration.

### Ending an agency relationship

This is where the schema pays for itself. When Foo ends its contract with the agency, one statement removes every membership the agency's people had in its tenant:

```sql
DELETE FROM memberships
WHERE tenant_id = :foo_tenant_id
  AND agency_id = :agency_id;
```

Foo's own employees are untouched. Nobody has to compare a member list against a spreadsheet of agency staff.

Without `agency_id`, this is the Option 4 problem from Part 1: a person at Foo going through the member list, guessing who came from the agency.

### Changing who owns a tenant

The client from Part 1 that brings work in-house and wants to keep what the agency produced: the agency created the tenant (Option 2 or 3), and now Foo takes it over.

```sql
BEGIN;

INSERT INTO organizations (name, kind)
VALUES ('Foo', 'client')
RETURNING id;

UPDATE tenants
SET owner_org_id = :foo_id
WHERE id = :foo_tenant_id;

COMMIT;
```

No content is copied, because content references the tenant and the tenant didn't change. Foo's people are added as members, the agency's people stay or go depending on what the two companies agreed (the offboarding query above removes them), and every asset, comment and history entry stays where it was.

Compare that with a model where content references the paying organization directly. The same handover is a data migration across every content table, done under time pressure, for a customer who is deciding whether to stay.

### The anti-pattern, in SQL

Option 1, the single tenant for all clients, usually ends up looking like this:

```sql
ALTER TABLE assets ADD COLUMN client_name TEXT;
```

The agency, or your product team trying to help it, starts separating clients with a column inside one tenant. Tenant isolation can't help here, because every row belongs to the same tenant and every agency employee is a member of it. Isolation now depends on every query, every search index, every export and every integration remembering to filter by `client_name`. That's exactly the mistake tenants exist to prevent, reintroduced one level down.

If agencies ask for this, they're telling you that managing many tenants is too hard. A tenant switcher, bulk invites across tenants, and the supertenant from Option 3 solve the actual problem.

### Useful next steps

The schema above is the foundation. Two things are worth building on top of it:

- **Let the database enforce isolation.** Filtering by `tenant_id` in application code works until someone forgets a `WHERE` clause. PostgreSQL's [row-level security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) can make sure each query only returns rows from tenants the current user is a member of, so a forgotten filter returns nothing instead of another client's data.
- **Keep the rules for who can manage access in one place.** In Options 1, 2 and 4, tenant admins invite people. Option 3 adds admins of the agency that owns the tenant. Write that rule down once, in a database function or a single service, so the API, the admin UI and background jobs can't disagree about it.

---

## Summary

Agencies don't fit the "one company, one tenant" assumption. They show up in at least four ways: one tenant for all their clients, a tenant per client, a supertenant with a tenant per client, or as invited members in tenants their clients own. Apart from cramming every client into one tenant, none of them is wrong, and the same customer may move through several of them.

You don't have to build for all four on day one. But keeping four concepts separate in your data model (users, organizations, tenants and memberships), pointing content at tenants rather than organizations, and recording why each user has access will let you support whichever option your customers turn out to need, without a rewrite when they change their minds.
