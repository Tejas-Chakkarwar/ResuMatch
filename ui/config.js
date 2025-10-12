// API Configuration
// Get your API keys from:
// - Gemini: https://makersuite.google.com/app/apikey
// - Tavily: https://tavily.com

const CONFIG = {
    // Gemini API Configuration
    GEMINI_API_KEY: 'AIzaSyCOiR98piaMKiGa6JW7dPimPz6RBYAsOYY',
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent',
    
    // Add your Tavily API key here
    TAVILY_API_KEY: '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',
    
    // Tavily API endpoint
    TAVILY_API_URL: 'https://api.tavily.com/search',
    
    // Search settings
    SEARCH_DEPTH: 'advanced', // 'basic' or 'advanced'
    MAX_RESULTS: 15, // Request more to filter out category pages
    
    // Exclude category/search pages
    EXCLUDE_KEYWORDS: [
        'jobs, employment',
        'job search',
        'search results',
        'browse jobs',
        'find jobs',
        'job listings'
    ]
};

// For demo purposes, you can also use mock data
CONFIG.USE_MOCK_DATA = false; // Set to false when you add your API keys

