# Ethara EvalOps Dashboard

A full-stack LLM dataset quality and evaluation dashboard built for Ethara AI's software engineer assessment.

## Features

- Add instruction-response dataset samples
- Score model responses on accuracy, helpfulness, safety, and clarity
- Review queue with search and domain/status filters
- Accept, reject, or mark samples for review
- Dashboard analytics for sample count and average quality score
- Export filtered dataset as JSON
- Backend API built with Node.js using no external dependencies

## Run Locally

```bash
npm start
```

Open:

```text
http://localhost:3000
```

## API Routes

- `GET /api/samples`
- `GET /api/stats`
- `POST /api/samples`
- `PATCH /api/samples/:id/status`

## Why This Project Fits Ethara AI

Ethara works on SFT, RLHF, and evaluation pipelines. This project demonstrates a practical workflow for reviewing LLM instruction datasets, applying rubrics, tracking quality, and exporting cleaned data.
