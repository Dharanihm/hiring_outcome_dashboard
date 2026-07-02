from flask import Flask, render_template, jsonify, request
import pandas as pd
import numpy as np
import os
import json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Load and prepare data with error handling
def load_data():
    try:
        df = pd.read_csv('data/hiring_outcomes.csv', encoding='utf-8')
        print(f"Loaded {len(df)} records successfully")
        print(f"Columns: {df.columns.tolist()}")
        print(f"Statuses: {df['Status'].unique()}")
        return df
    except Exception as e:
        print(f"Error loading CSV: {e}")
        return create_sample_data()

def create_sample_data():
    """Create sample data if CSV fails to load"""
    np.random.seed(42)
    
    candidates = [
        'Emily Johnson', 'Michael Smith', 'Sarah Williams', 'David Brown', 'Lisa Davis',
        'James Wilson', 'Jennifer Lee', 'Robert Martinez', 'Maria Rodriguez', 'John Anderson',
        'Patricia Taylor', 'Thomas Clark', 'Barbara Garcia', 'Christopher Wright', 'Linda Miller',
        'Daniel Lopez', 'Susan Moore', 'Charles Scott', 'Margaret Davis', 'Matthew Johnson',
        'Elizabeth Williams', 'Andrew Brown', 'Jessica Jones', 'Kevin Miller', 'Nancy Garcia'
    ]
    
    departments = ['Engineering', 'Marketing', 'Sales', 'Finance', 'Human Resources', 'Operations']
    statuses = ['Hired', 'Rejected', 'Offer Accepted', 'Offer Declined']
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    data = []
    for i in range(100):
        candidate = candidates[i % len(candidates)]
        dept = np.random.choice(departments)
        status = np.random.choice(statuses, p=[0.30, 0.30, 0.25, 0.15])
        month = months[i % 12]
        data.append([candidate, dept, status, month])
    
    df = pd.DataFrame(data, columns=['Candidate', 'Department', 'Status', 'Month'])
    
    # Ensure data directory exists
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/hiring_outcomes.csv', index=False)
    print("Created sample CSV with 100 records")
    
    return df

# Load the data
df = load_data()

@app.route('/')
def index():
    # Calculate KPI metrics
    total_candidates = len(df)
    hired = len(df[df['Status'] == 'Hired'])
    rejected = len(df[df['Status'] == 'Rejected'])
    offer_accepted = len(df[df['Status'] == 'Offer Accepted'])
    offer_declined = len(df[df['Status'] == 'Offer Declined'])
    
    hiring_success_rate = round((hired / total_candidates) * 100, 1) if total_candidates > 0 else 0
    offer_acceptance_rate = round((offer_accepted / (offer_accepted + offer_declined)) * 100, 1) if (offer_accepted + offer_declined) > 0 else 0
    
    # Department-wise hiring
    dept_hiring = df[df['Status'] == 'Hired'].groupby('Department').size().reset_index(name='count')
    dept_hiring_dict = dict(zip(dept_hiring['Department'], dept_hiring['count']))
    
    # Department success rates
    dept_success_list = []
    for dept in df['Department'].unique():
        dept_data = df[df['Department'] == dept]
        total = len(dept_data)
        hired_count = len(dept_data[dept_data['Status'] == 'Hired'])
        success_rate = round((hired_count / total) * 100, 1) if total > 0 else 0
        dept_success_list.append({'department': dept, 'success_rate': success_rate})
    
    dept_success_df = pd.DataFrame(dept_success_list)
    dept_success_dict = dict(zip(dept_success_df['department'], dept_success_df['success_rate']))
    
    # Monthly hiring trends
    month_order = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    monthly_trend = []
    for month in month_order:
        count = len(df[(df['Status'] == 'Hired') & (df['Month'] == month)])
        monthly_trend.append(count)
    
    # Recent activity
    recent_activity = df.head(10).to_dict('records')
    
    # Prepare data for charts - ensure all values are Python native types
    chart_data = {
        'outcome_distribution': {
            'Hired': int(hired),
            'Rejected': int(rejected),
            'Offer Accepted': int(offer_accepted),
            'Offer Declined': int(offer_declined)
        },
        'dept_hiring': {k: int(v) for k, v in dept_hiring_dict.items()},
        'monthly_trend': [int(x) for x in monthly_trend],
        'offer_status': {
            'Accepted': int(offer_accepted),
            'Declined': int(offer_declined)
        },
        'dept_success': {k: float(v) for k, v in dept_success_dict.items()},
        'departments': list(df['Department'].unique()),
        'months': month_order
    }
    
    print("Chart Data:", json.dumps(chart_data, indent=2))  # Debug print
    
    return render_template(
        'index.html',
        total_candidates=int(total_candidates),
        hired=int(hired),
        rejected=int(rejected),
        offer_accepted=int(offer_accepted),
        offer_declined=int(offer_declined),
        hiring_success_rate=float(hiring_success_rate),
        offer_acceptance_rate=float(offer_acceptance_rate),
        avg_time_to_hire=14,
        recent_activity=recent_activity,
        chart_data=chart_data
    )

@app.route('/api/search')
def search_candidates():
    query = request.args.get('q', '').lower()
    if query:
        filtered = df[df['Candidate'].str.lower().str.contains(query, na=False)]
        results = filtered.head(20).to_dict('records')
        return jsonify(results)
    return jsonify([])

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000) 