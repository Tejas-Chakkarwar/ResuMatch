#!/bin/bash

echo "🧪 Testing Connection to External Endpoint"
echo "==========================================="
echo ""
echo "Endpoint: http://10.20.15.89:5001/api/metaData"
echo ""

# Test 1: Resume Parsed
echo "📤 Test 1: Sending Resume Data..."
response=$(curl -s -X POST http://10.20.15.89:5001/api/metaData \
  -H "Content-Type: application/json" \
  -d '{
    "type": "resume_parsed",
    "target_role": "Full Stack Developer",
    "resume_data": {
      "skills": ["JavaScript", "React"],
      "experience_years": 5,
      "education": ["Bachelor Degree"],
      "summary": "Experienced developer"
    },
    "resume_text": "Sample resume text",
    "timestamp": "2025-10-12T00:00:00Z"
  }' \
  -w "\nHTTP_CODE:%{http_code}")

http_code=$(echo "$response" | grep "HTTP_CODE" | cut -d: -f2)
body=$(echo "$response" | grep -v "HTTP_CODE")

if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
  echo "✅ SUCCESS! Response:"
  echo "$body" | python3 -m json.tool 2>/dev/null || echo "$body"
else
  echo "❌ FAILED with HTTP $http_code"
  echo "$body"
fi

echo ""
echo "==========================================="
echo "Run this script anytime to test: ./test-connection.sh"

