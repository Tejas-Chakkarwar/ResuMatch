# Local Job Descriptions Implementation

## Overview
The system now uses local JSON job descriptions instead of fetching external job postings. This provides more reliable and consistent job data for the resume optimization process.

## Implementation Details

### 1. Job Description Files
Created 5 job description JSON files in `/public/data/job-descriptions/`:

- `backend-engineer.json` - Backend Engineer role at Stripe
- `frontend-engineer.json` - Frontend Engineer role at Shopify  
- `machine-learning-engineer.json` - Machine Learning Engineer role at Datadog
- `data-engineer.json` - Data Engineer role at Snowflake
- `devops-engineer.json` - DevOps Engineer role at Cloudflare

### 2. Role Mapping
The system maps user role selections to specific job descriptions:

```javascript
const roleMapping = {
  'frontend': 'frontend-engineer.json',
  'backend': 'backend-engineer.json', 
  'full stack': 'machine-learning-engineer.json', // As requested
  'data engineer': 'data-engineer.json',
  'devops': 'devops-engineer.json',
  'machine learning': 'machine-learning-engineer.json'
};
```

### 3. Updated Flow

#### Step 1: Role Selection
- User selects role in the main UI ("What role are you targeting?")
- Role is stored in `sessionStorage` when "Optimize Resume" is clicked

#### Step 2: Resume Optimization
- Resume optimizer page reads the selected role from `sessionStorage`
- Loads the appropriate job description JSON file
- Sends both resume data and job description to backend endpoint

#### Step 3: Backend Integration
- Data is sent to `http://10.0.0.92:5001/api/getData` in Flask format:
```json
{
  "selected": "No",
  "resume": { /* parsed resume data */ },
  "job": { /* job description from local JSON */ }
}
```

## Key Changes Made

### 1. ResuMatchApp.tsx
- Updated "Optimize Resume" button to store selected role in `sessionStorage`
- Added `sessionStorage.setItem('selectedRole', role);`

### 2. resume-optimizer/page.tsx
- Replaced `parseJobData()` function with `getJobDataFromLocalFiles()`
- Updated `generateOptimizedResume()` to use selected role instead of job URL
- Removed external URL fetching logic

### 3. File Structure
```
resumatch-v2/
├── public/
│   └── data/
│       └── job-descriptions/
│           ├── backend-engineer.json
│           ├── frontend-engineer.json
│           ├── machine-learning-engineer.json
│           ├── data-engineer.json
│           └── devops-engineer.json
```

## Benefits

1. **Reliability**: No dependency on external job posting URLs
2. **Consistency**: Standardized job description format
3. **Speed**: Faster loading without external API calls
4. **Control**: Full control over job description content
5. **Offline**: Works without internet connectivity for job data

## Usage

1. User uploads resume and selects role (Frontend, Backend, Full Stack, Data Engineer, DevOps)
2. User clicks "Find Matching Jobs" to see job listings
3. User clicks "Optimize Resume" on any job listing
4. System loads appropriate job description based on selected role
5. Both resume and job data are sent to backend for optimization

## Testing

To test the system:
1. Upload a resume (e.g., John Doe resume)
2. Select a role (e.g., "Backend")
3. Click "Find Matching Jobs"
4. Click "Optimize Resume" on any job
5. Check console for loaded job description
6. Verify data sent to backend endpoint

The system now provides a more robust and reliable experience for resume optimization!
