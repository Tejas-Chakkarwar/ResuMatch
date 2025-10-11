# Tavily API Setup Guide

This guide will help you set up the Tavily API integration for real-time job searching.

## What is Tavily?

Tavily is a search API designed specifically for AI agents and LLMs. It provides:
- Real-time web search results
- Domain-specific filtering
- Clean, structured data
- Fast response times

## Step-by-Step Setup

### 1. Create a Tavily Account

1. Go to [https://tavily.com](https://tavily.com)
2. Click "Sign Up" or "Get Started"
3. Complete the registration process
4. Verify your email address

### 2. Get Your API Key

1. Log in to your Tavily dashboard
2. Navigate to the API section
3. Copy your API key (it should look like: `tvly-xxxxxxxxxxxxx`)

### 3. Configure the Application

1. Open the `config.js` file in your project
2. Find this line:
   ```javascript
   TAVILY_API_KEY: 'YOUR_TAVILY_API_KEY_HERE',
   ```
3. Replace `YOUR_TAVILY_API_KEY_HERE` with your actual API key:
   ```javascript
   TAVILY_API_KEY: 'tvly-your-actual-key-here',
   ```
4. Change `USE_MOCK_DATA` to false:
   ```javascript
   CONFIG.USE_MOCK_DATA = false;
   ```

### 4. Test the Integration

1. Open `index.html` in your web browser
2. Fill in the job preferences (role and job type)
3. Upload a resume (any file for testing)
4. Click "Analyze Resume"
5. Watch the console (F12 → Console) for API calls
6. You should see real job postings appear!

## API Configuration Options

You can customize the Tavily search in `config.js`:

```javascript
// Search depth - 'basic' is faster, 'advanced' is more thorough
SEARCH_DEPTH: 'advanced',

// Maximum number of results to return
MAX_RESULTS: 10,

// Only search these job board domains
INCLUDE_DOMAINS: [
    'linkedin.com/jobs',
    'indeed.com',
    'glassdoor.com',
    'monster.com',
    'dice.com',
    'simplyhired.com'
]
```

## How the Filtering Works

The app automatically filters out category/search pages to show only actual job postings:

**Filtered Out:**
- Pages with titles like "1000+ Full Stack Developer Jobs"
- Indeed/LinkedIn search result pages
- Generic job listing pages
- Category browsing pages

**Kept:**
- Individual job postings from company career sites
- Direct job postings on Greenhouse, Lever, Workday
- Specific job opportunities with company names

You'll see console logs like: `Filtered 15 results down to 8 actual job postings`

## Troubleshooting

### "Using mock data" message in console
- Check that `USE_MOCK_DATA` is set to `false`
- Verify your API key is correct
- Make sure you're not using the placeholder key

### Getting category pages instead of actual jobs
- The app now automatically filters these out
- If you see mock data, it means no actual job postings passed the filters
- Try different role selections or job types
- Check console for filtering statistics

### API returns no results
- Try different role selections
- Check your internet connection
- Verify the API key is valid
- Look at console errors for specific issues

### "API error: 401" or "API error: 403"
- Your API key is invalid or expired
- Get a new API key from Tavily dashboard
- Make sure there are no extra spaces in the key

### CORS errors
- Tavily API should work from browser
- If you see CORS errors, you may need to set up a simple backend proxy
- Alternatively, test with a local server (not file://)

## API Rate Limits

Tavily has different rate limits based on your plan:
- **Free tier**: 1000 searches/month
- Check [Tavily pricing](https://tavily.com/pricing) for more details

## Security Best Practices

⚠️ **Important**: Never commit your API key to public repositories!

1. The `.gitignore` file is configured to ignore `config.local.js`
2. Consider creating `config.local.js` for your personal API key
3. Keep `config.js` with the placeholder for version control
4. For production, use environment variables or secure key management

## Sample Search Query

When you select:
- **Role**: Frontend Developer
- **Job Type**: Full-Time

The app searches Tavily with:
```
"Frontend Developer full time job openings hiring now 2024"
```

This returns relevant job postings from the configured job boards.

## Additional Resources

- [Tavily Documentation](https://docs.tavily.com)
- [Tavily API Reference](https://docs.tavily.com/api-reference)
- [Tavily Playground](https://tavily.com/playground) - Test queries

## Need Help?

If you encounter issues:
1. Check the browser console for error messages
2. Verify your API key in the Tavily dashboard
3. Test your API key using Tavily's playground
4. Review this guide for configuration steps

---

Happy job hunting! 🚀

