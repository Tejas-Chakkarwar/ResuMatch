"""
Example External Endpoint Server

This is a simple Flask server that demonstrates how to receive and process
data from the ResuMatch application.

To run:
    pip install flask flask-cors
    python example-server/server.py

Then set in your .env.local:
    EXTERNAL_MODEL_ENDPOINT=http://localhost:5000/api/process
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for development

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# In-memory storage for demo purposes
data_store = {
    'resumes': [],
    'job_searches': [],
    'evaluations': []
}

@app.route('/', methods=['GET'])
def index():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'message': 'ResuMatch Example Server',
        'endpoints': {
            'process': '/api/process',
            'evaluate': '/api/evaluate',
            'stats': '/api/stats'
        }
    })

@app.route('/api/process', methods=['POST'])
def process_data():
    """Main processing endpoint for resume and job search data"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        data_type = data.get('type')
        logger.info(f"📥 Received {data_type} data")
        
        # Log the payload structure
        logger.info(f"Payload keys: {list(data.keys())}")
        
        if data_type == 'resume_parsed':
            return handle_resume_parsed(data)
            
        elif data_type == 'job_search_results':
            return handle_job_search_results(data)
            
        elif data_type == 'job_evaluation':
            return handle_job_evaluation(data)
        
        return jsonify({
            'success': False,
            'error': f'Unknown data type: {data_type}'
        }), 400
        
    except Exception as e:
        logger.error(f"❌ Error processing request: {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/evaluate', methods=['POST'])
def evaluate_data():
    """Dedicated evaluation endpoint"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        logger.info("📊 Received evaluation request")
        return handle_job_evaluation(data)
        
    except Exception as e:
        logger.error(f"❌ Error processing evaluation: {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def handle_resume_parsed(data):
    """Process parsed resume data"""
    resume_data = data.get('resume_data', {})
    target_role = data.get('target_role', 'Unknown')
    resume_text = data.get('resume_text', '')
    
    logger.info("=" * 60)
    logger.info("📄 RESUME PARSED")
    logger.info("=" * 60)
    logger.info(f"Target Role: {target_role}")
    logger.info(f"Skills: {', '.join(resume_data.get('skills', []))}")
    logger.info(f"Experience: {resume_data.get('experience_years', 0)} years")
    logger.info(f"Education: {', '.join(resume_data.get('education', []))}")
    logger.info(f"Summary: {resume_data.get('summary', 'N/A')}")
    logger.info(f"Resume Text Length: {len(resume_text)} characters")
    logger.info("=" * 60)
    
    # Store in memory
    resume_entry = {
        'id': len(data_store['resumes']) + 1,
        'timestamp': datetime.now().isoformat(),
        'target_role': target_role,
        'resume_data': resume_data,
        'text_length': len(resume_text)
    }
    data_store['resumes'].append(resume_entry)
    
    # Here you would typically:
    # 1. Store the resume in a database
    # 2. Run your ML model for initial analysis
    # 3. Extract additional features
    # 4. Generate embeddings for matching
    
    return jsonify({
        'success': True,
        'data': {
            'resume_id': resume_entry['id'],
            'processed': True,
            'message': 'Resume data received and processed',
            'skills_count': len(resume_data.get('skills', [])),
            'target_role': target_role
        }
    })

def handle_job_search_results(data):
    """Process job search results"""
    target_role = data.get('target_role', 'Unknown')
    resume_data = data.get('resume_data', {})
    jobs = data.get('jobs', [])
    total_results = data.get('total_results', 0)
    
    logger.info("=" * 60)
    logger.info("🔍 JOB SEARCH RESULTS")
    logger.info("=" * 60)
    logger.info(f"Target Role: {target_role}")
    logger.info(f"Total Jobs Found: {total_results}")
    logger.info(f"User Skills: {', '.join(resume_data.get('skills', []))}")
    
    for i, job in enumerate(jobs, 1):
        logger.info(f"\nJob {i}:")
        logger.info(f"  Title: {job.get('title')}")
        logger.info(f"  Company: {job.get('company')}")
        logger.info(f"  Location: {job.get('location')}")
        logger.info(f"  Skills: {', '.join(job.get('skills', []))}")
    
    logger.info("=" * 60)
    
    # Store in memory
    search_entry = {
        'id': len(data_store['job_searches']) + 1,
        'timestamp': datetime.now().isoformat(),
        'target_role': target_role,
        'total_results': total_results,
        'jobs': jobs
    }
    data_store['job_searches'].append(search_entry)
    
    # Here you would typically:
    # 1. Store job postings in database
    # 2. Run matching algorithm
    # 3. Calculate similarity scores
    # 4. Rank jobs based on user profile
    # 5. Return enhanced job data
    
    # Simple skill matching analysis
    user_skills_lower = [s.lower() for s in resume_data.get('skills', [])]
    matches = []
    
    for job in jobs:
        job_skills_lower = [s.lower() for s in job.get('skills', [])]
        matching_skills = [s for s in user_skills_lower if any(js in s or s in js for js in job_skills_lower)]
        match_percentage = (len(matching_skills) / max(len(job_skills_lower), 1)) * 100 if job_skills_lower else 0
        
        matches.append({
            'job_id': job.get('id'),
            'job_title': job.get('title'),
            'match_percentage': round(match_percentage, 2),
            'matching_skills': matching_skills
        })
    
    return jsonify({
        'success': True,
        'data': {
            'search_id': search_entry['id'],
            'processed': True,
            'message': 'Job search results received and analyzed',
            'total_jobs': total_results,
            'matches': matches
        }
    })

def handle_job_evaluation(data):
    """Process job evaluation"""
    target_role = data.get('target_role', 'Unknown')
    resume_data = data.get('resume_data', {})
    job = data.get('job', {})
    evaluation = data.get('evaluation', {})
    
    logger.info("=" * 60)
    logger.info("✨ JOB EVALUATION")
    logger.info("=" * 60)
    logger.info(f"Target Role: {target_role}")
    logger.info(f"Job Title: {job.get('title')}")
    logger.info(f"Company: {job.get('company')}")
    logger.info(f"Overall Score: {evaluation.get('overall_score')}/10")
    logger.info(f"Match Percentage: {evaluation.get('match_percentage')}%")
    logger.info(f"Summary: {evaluation.get('summary')}")
    
    logger.info("\n📊 Category Scores:")
    for category in evaluation.get('categories', []):
        logger.info(f"  {category.get('name')}: {category.get('score')}/10 (weight: {category.get('weight')*100}%)")
    
    logger.info(f"\n✅ Matching Skills: {', '.join(evaluation.get('top_matching_skills', []))}")
    logger.info(f"❌ Missing Skills: {', '.join(evaluation.get('critical_missing_skills', []))}")
    
    logger.info("\n💡 Key Suggestions:")
    for i, suggestion in enumerate(evaluation.get('key_suggestions', []), 1):
        logger.info(f"  {i}. {suggestion}")
    
    logger.info("=" * 60)
    
    # Store in memory
    eval_entry = {
        'id': len(data_store['evaluations']) + 1,
        'timestamp': datetime.now().isoformat(),
        'target_role': target_role,
        'job_title': job.get('title'),
        'company': job.get('company'),
        'match_percentage': evaluation.get('match_percentage'),
        'overall_score': evaluation.get('overall_score')
    }
    data_store['evaluations'].append(eval_entry)
    
    # Here you would typically:
    # 1. Store evaluation in database
    # 2. Run advanced analysis
    # 3. Generate personalized recommendations
    # 4. Update user profile
    # 5. Track application progress
    
    return jsonify({
        'success': True,
        'data': {
            'evaluation_id': eval_entry['id'],
            'processed': True,
            'message': 'Job evaluation received and stored',
            'match_percentage': evaluation.get('match_percentage'),
            'overall_score': evaluation.get('overall_score')
        }
    })

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get statistics about processed data"""
    stats = {
        'total_resumes': len(data_store['resumes']),
        'total_job_searches': len(data_store['job_searches']),
        'total_evaluations': len(data_store['evaluations']),
        'recent_resumes': data_store['resumes'][-5:] if data_store['resumes'] else [],
        'recent_evaluations': data_store['evaluations'][-5:] if data_store['evaluations'] else []
    }
    
    logger.info("📈 Stats requested")
    return jsonify(stats)

@app.route('/api/clear', methods=['POST'])
def clear_data():
    """Clear all stored data (for testing)"""
    data_store['resumes'].clear()
    data_store['job_searches'].clear()
    data_store['evaluations'].clear()
    
    logger.info("🗑️ Data cleared")
    return jsonify({
        'success': True,
        'message': 'All data cleared'
    })

if __name__ == '__main__':
    logger.info("=" * 60)
    logger.info("🚀 Starting ResuMatch Example Server")
    logger.info("=" * 60)
    logger.info("Server will listen on: http://localhost:5001")
    logger.info("")
    logger.info("Configuration for .env.local:")
    logger.info("  EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process")
    logger.info("  EXTERNAL_EVALUATION_ENDPOINT=http://localhost:5001/api/evaluate")
    logger.info("=" * 60)
    
    app.run(debug=True, port=5001, host='0.0.0.0')

