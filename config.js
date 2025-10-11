// Tavily API Configuration
// Get your API key from https://tavily.com

const CONFIG = {
    // Add your Tavily API key here
    TAVILY_API_KEY: 'YOUR_TAVILY_API_KEY_HERE',
    
    // Tavily API endpoint
    TAVILY_API_URL: 'https://api.tavily.com/search',
    
    // Search settings
    SEARCH_DEPTH: 'advanced', // 'basic' or 'advanced'
    MAX_RESULTS: 10,
    INCLUDE_DOMAINS: [
        'linkedin.com/jobs',
        'indeed.com',
        'glassdoor.com',
        'monster.com',
        'dice.com',
        'simplyhired.com'
    ]
};

// For demo purposes, you can also use mock data
CONFIG.USE_MOCK_DATA = true; // Set to false when you add your Tavily API key

