# Crustdata API Specifications

This repository contains the OpenAPI specification for the [Crustdata API](https://docs.crustdata.com):
people, company, job, social post and web data for apps and AI agents.

| File | What it is |
| - | - |
| [`crustdata-openapi-spec.yaml`](crustdata-openapi-spec.yaml) | The spec. 70 operations, OpenAPI 3.0.3, API version `2025-11-01`. |
| [`crustdata-openapi-spec.json`](crustdata-openapi-spec.json) | The same spec as JSON, for tools that want JSON. |

Every operation carries a summary, a full description with its price in credits and rate limit, request
and response examples, and the error codes it returns.

To call the API you need an API key. Get one from the [Crustdata dashboard](https://app.crustdata.com).

## Quick start

```bash
curl --request POST \
  --url https://api.crustdata.com/company/identify \
  --header "authorization: Bearer $CRUSTDATA_API_KEY" \
  --header 'content-type: application/json' \
  --header 'x-api-version: 2025-11-01' \
  --data '{"domains": ["retool.com"]}'
```

Every request sends two headers: `authorization: Bearer <key>` and `x-api-version: 2025-11-01`.

## Use the spec

- **Postman or Insomnia:** import `crustdata-openapi-spec.yaml` (Import > File, or paste the raw GitHub URL).
- **Generate a client:** point any OpenAPI generator at the file, for example
  `npx @openapitools/openapi-generator-cli generate -i crustdata-openapi-spec.yaml -g python -o ./crustdata-client`.
- **AI agents and LLM tools:** load the spec as a tool definition, or use the hosted
  [MCP server](https://docs.crustdata.com/for-agents/mcp) and [llms.txt](https://docs.crustdata.com/llms.txt).
- **Terminal:** the [Crustdata CLI](https://docs.crustdata.com/for-agents/cli) covers the same endpoints.

## API Endpoints

### Company

[Company Search API](https://docs.crustdata.com/company-docs/search/introduction): `POST /company/search`

Find companies with structured filters, a plain-language query, or both. Filters cover firmographics,
headcount, funding, hiring, technographics and more, with sorting and cursor pagination.

[Company Autocomplete API](https://docs.crustdata.com/company-docs/autocomplete/introduction): `POST /company/search/autocomplete`

Get valid values for a Company Search field, for example industries that start with "soft".

[Company Identify API](https://docs.crustdata.com/company-docs/identify/introduction): `POST /company/identify`

Match a company from a name, domain, Crustdata ID or profile URL.

[Company Enrichment API](https://docs.crustdata.com/company-docs/enrichment/introduction): `POST /company/enrich`

Get the full company profile: firmographics, headcount over time, funding, web traffic, reviews, people and news.

### Person

[People Search API](https://docs.crustdata.com/person-docs/search/introduction): `POST /person/search`

Find people by title, seniority, company, school, location, skills and career history, with sorting and cursor pagination.

[Person Autocomplete API](https://docs.crustdata.com/person-docs/autocomplete/introduction): `POST /person/search/autocomplete` and `POST /professional_network/search/autocomplete`

Get valid values for People Search fields, and for live search filters.

[Person Identify API](https://docs.crustdata.com/person-docs/identify/introduction): `POST /person/identify`

Find people from profile URLs, business emails (reverse email lookup) or Google Scholar URLs.

[Person Enrichment API](https://docs.crustdata.com/person-docs/enrichment/introduction): `POST /person/enrich`

Get the full person profile: employment history with dates, education, skills and location.

[Contact Enrichment API](https://docs.crustdata.com/person-docs/contact/enrich): `POST /person/contact/enrich`

Get work emails, personal emails and phone numbers for a person.

### Job

[Job Postings Search API](https://docs.crustdata.com/job-docs/search/introduction): `POST /job/search`

Search open job listings with the hiring company's firmographics attached.

[Job Autocomplete API](https://docs.crustdata.com/job-docs/autocomplete/introduction): `POST /job/search/autocomplete`

Get valid values for a Job Search field.

### Social Post

[Social Post Search API](https://docs.crustdata.com/social-post-docs/indexed-search/introduction): `POST /social_post/search`

Search public posts from professional networks by keyword, author, company or date.

### Live

These endpoints fetch fresh data from the web on each request instead of reading the Crustdata
datasets. See [pricing](https://docs.crustdata.com/general/pricing) and
[rate limits](https://docs.crustdata.com/general/rate-limits).

Live Company Search: `POST /company/professional_network/search/live`

Search companies in real time by industry, headcount, region, revenue, followers, Fortune ranking and more.

Live People Search: `POST /person/professional_network/search/live`

Search people in real time, up to 2,000 profiles per request. Use `POST /professional_network/search/autocomplete` for filter values.

Live Person Enrichment: `POST /person/professional_network/enrich/live`

Get a fresh person profile from the web when it isn't in the cache yet, or when you need the latest version.

Live Job Listings: `POST /job/professional_network/search/live`

Get the job listings a company has published right now.

Live Social Post Search: `POST /social_post/professional_network/search/live`

Search recent social posts by keyword, with Boolean operators, and filters for author, company and mentions.

Live Social Posts: `POST /social_post/professional_network/enrich/live`

Get recent posts for one person, one post URL or one company.

### Developer profiles and employee reviews

Dev Platform Enrichment: `POST /dev_platform/enrich`

Get the developer platform profiles linked to a person.

Employee Review Enrichment: `POST /employee_review/enrich`

Get a company's employee review profile: overall rating and category ratings for culture, work-life balance, management and more.

### Web

[Web Search API](https://docs.crustdata.com/web-docs/search/introduction): `POST /web/search/live`

Search the web in real time across web, news, academic and social sources.

[Web Fetch API](https://docs.crustdata.com/web-docs/fetch/introduction): `POST /web/enrich/live`

Fetch the content of one or more web pages.

### Agent Search (beta)

[Agent Search API](https://docs.crustdata.com/agent-search-docs/overview): `POST /agent/searches`, `GET /agent/searches`, `GET /agent/searches/{search_id}`, `GET /agent/searches/{search_id}/events`, `POST /agent/searches/{search_id}/cancel`

Ask a question in plain words. An agent searches the Crustdata datasets in the background and returns
the matching people, companies or jobs with the reason each one matches.

### Batch

[Batch APIs](https://docs.crustdata.com/company-docs/search/batch-search): `POST /batch/{company,person,job,social_post}/...`, `GET /batch/{batch_id}`, `GET /batch/`

Run company search and enrich, person search, enrich, contact enrich, identify and verify, job search,
and the live searches and enrichments as asynchronous jobs, then download the full result set as a file.

### Watch

[Discovery Watches](https://docs.crustdata.com/watcher-docs/company/discovery): `/watch/{dataset}/search`

Re-run a search on a schedule and get only the new matches, delivered to a webhook, Slack, Google Chat or email.

[Entity Watches](https://docs.crustdata.com/watcher-docs/company/entity): `/watch/{dataset}`

Watch a list of people or companies and get notified when a field changes: a job change, a funding round, a headcount jump.

[Watch Runs](https://docs.crustdata.com/api-reference/watch-apis/list-a-watchs-runs): `/watch/{dataset}/{watch_id}/runs`

See each run of a watch and the records it delivered.

[Any watch by id](https://docs.crustdata.com/watcher-docs/list-watches): `GET /watch/`, `/watch/{watch_id}`, `/watch/{watch_id}/runs`

List every watch you have, then read, update, cancel or see the runs of one by its id alone, whatever its kind or dataset.

### Account

[Account APIs](https://docs.crustdata.com/general/permissions): `GET /account/endpoints`, `/account/credits`, `/account/usage/*`

Free endpoints for your endpoint access, enabled fields, rate limits, credit balance and usage history.

## How this spec is built

[`crustdata-openapi-spec.yaml`](crustdata-openapi-spec.yaml) is Crustdata's combined OpenAPI spec.
The JSON file is generated from it.

```bash
npm install
npm run build      # write crustdata-openapi-spec.json from the YAML
npm run validate   # structure checks, then redocly lint
```

To update the spec, replace the YAML file with the new published one and run both commands. Don't edit
either file by hand.

## License

The specification is available under the [MIT License](LICENSE).
