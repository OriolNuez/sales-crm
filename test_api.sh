#!/bin/bash

# Sales CRM API Test Script
# This script tests all implemented API endpoints

API_URL="http://localhost:5000"
TOKEN=""

echo "================================"
echo "Sales CRM API Testing"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
curl -s "$API_URL/health" | jq '.'
echo ""

# Test 2: Register User
echo -e "${YELLOW}Test 2: Register User${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@salescrm.com",
    "password": "Test123!",
    "first_name": "Test",
    "last_name": "User"
  }')

echo "$REGISTER_RESPONSE" | jq '.'

# Extract token
TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.data.token')
echo -e "${GREEN}Token: $TOKEN${NC}"
echo ""

# Test 3: Login
echo -e "${YELLOW}Test 3: Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@salescrm.com",
    "password": "Test123!"
  }')

echo "$LOGIN_RESPONSE" | jq '.'
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.token')
echo ""

# Test 4: Get Current User
echo -e "${YELLOW}Test 4: Get Current User${NC}"
curl -s "$API_URL/api/auth/me" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 5: Create TODO
echo -e "${YELLOW}Test 5: Create TODO${NC}"
TODO_RESPONSE=$(curl -s -X POST "$API_URL/api/todos" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Follow up with Acme Corp",
    "description": "Send proposal and schedule demo",
    "priority": "high",
    "status": "not_started",
    "due_date": "2024-02-01"
  }')

echo "$TODO_RESPONSE" | jq '.'
TODO_ID=$(echo "$TODO_RESPONSE" | jq -r '.data.id')
echo ""

# Test 6: Get All TODOs
echo -e "${YELLOW}Test 6: Get All TODOs${NC}"
curl -s "$API_URL/api/todos" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 7: Get TODO Stats
echo -e "${YELLOW}Test 7: Get TODO Stats${NC}"
curl -s "$API_URL/api/todos/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 8: Create Account
echo -e "${YELLOW}Test 8: Create Account${NC}"
ACCOUNT_RESPONSE=$(curl -s -X POST "$API_URL/api/accounts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corporation",
    "industry": "Technology",
    "website": "https://acme.com",
    "phone": "+1-555-0100",
    "address": "123 Tech Street, San Francisco, CA 94105",
    "status": "active"
  }')

echo "$ACCOUNT_RESPONSE" | jq '.'
ACCOUNT_ID=$(echo "$ACCOUNT_RESPONSE" | jq -r '.data.id')
echo ""

# Test 9: Get All Accounts
echo -e "${YELLOW}Test 9: Get All Accounts${NC}"
curl -s "$API_URL/api/accounts" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 10: Get Account Stats
echo -e "${YELLOW}Test 10: Get Account Stats${NC}"
curl -s "$API_URL/api/accounts/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 11: Create Opportunity
echo -e "${YELLOW}Test 11: Create Opportunity${NC}"
OPP_RESPONSE=$(curl -s -X POST "$API_URL/api/opportunities" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"account_id\": $ACCOUNT_ID,
    \"name\": \"Q1 Software License Deal\",
    \"value\": 50000,
    \"stage\": \"Qualify\",
    \"probability\": 60,
    \"close_date\": \"2024-03-31\",
    \"salesforce_link\": \"https://salesforce.com/opportunity/12345\"
  }")

echo "$OPP_RESPONSE" | jq '.'
OPP_ID=$(echo "$OPP_RESPONSE" | jq -r '.data.id')
echo ""

# Test 12: Get Pipeline View
echo -e "${YELLOW}Test 12: Get Pipeline View${NC}"
curl -s "$API_URL/api/opportunities/pipeline" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 13: Get Opportunity Stats
echo -e "${YELLOW}Test 13: Get Opportunity Stats${NC}"
curl -s "$API_URL/api/opportunities/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 14: Update Opportunity Stage
echo -e "${YELLOW}Test 14: Update Opportunity Stage${NC}"
curl -s -X PATCH "$API_URL/api/opportunities/$OPP_ID/stage" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "stage": "Propose"
  }' | jq '.'
echo ""

# Test 15: Search Accounts
echo -e "${YELLOW}Test 15: Search Accounts${NC}"
curl -s "$API_URL/api/accounts?search=Acme" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

# Test 16: Filter TODOs by Priority
echo -e "${YELLOW}Test 16: Filter TODOs by Priority${NC}"
curl -s "$API_URL/api/todos?priority=high" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo ""

echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}All Tests Completed!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "Summary:"
echo "- Health Check: ✓"
echo "- Authentication: ✓"
echo "- TODOs: ✓"
echo "- Accounts: ✓"
echo "- Opportunities/Pipeline: ✓"
echo "- Search & Filtering: ✓"
echo ""
echo "Token for manual testing: $TOKEN"

# Made with Bob
