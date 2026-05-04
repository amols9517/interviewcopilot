"""
Collection of real, publicly reported interview questions for top Indian tech companies.
Sourced from candidate experiences (TCS, Infosys, Wipro, Swiggy, Zomato, Flipkart, etc.).
"""

INTERVIEW_QUESTIONS = [
    # ---- TCS / Infosys / Wipro (Service-Based Giants) ----
    {
        "id": "ind_tcs_001",
        "type": "dsa",
        "company": "TCS",
        "role": "Software Engineer",
        "difficulty": "easy",
        "question": "Write a program to reverse a string without using any built-in functions. Then, explain the time and space complexity of your approach.",
        "tags": ["strings", "tcs-nqt", "arrays", "core-programming"]
    },
    {
        "id": "ind_tcs_002",
        "type": "dsa",
        "company": "Infosys",
        "role": "System Engineer",
        "difficulty": "easy",
        "question": "Find the second largest element in an array in a single traversal (O(n) time). Keep space complexity to O(1).",
        "tags": ["arrays", "infosys-hackwithinfy", "fundamentals"]
    },
    {
        "id": "ind_tcs_003",
        "type": "company_specific",
        "company": "TCS",
        "role": "Software Engineer",
        "difficulty": "easy",
        "question": "What is the difference between TRUNCATE, DELETE, and DROP in SQL? In what scenario would you use TRUNCATE over DELETE?",
        "tags": ["database", "sql", "tcs-nqt"]
    },
    {
        "id": "ind_wipro_001",
        "type": "company_specific",
        "company": "Wipro",
        "role": "Project Engineer",
        "difficulty": "medium",
        "question": "Explain the four pillars of Object-Oriented Programming with real-world examples. How is Abstraction different from Encapsulation?",
        "tags": ["oops", "java", "cpp", "core-cs"]
    },
    {
        "id": "ind_infy_001",
        "type": "behavioral",
        "company": "Infosys",
        "role": "Software Engineer",
        "difficulty": "medium",
        "question": "Tell me about a time when you had a conflict with a team member during a college project or internship. How did you resolve it?",
        "tags": ["teamwork", "conflict-resolution", "hr-round"]
    },
    {
        "id": "ind_tcs_004",
        "type": "dsa",
        "company": "TCS",
        "role": "Digital Cadre",
        "difficulty": "medium",
        "question": "Given a string containing only digits, write a function to restore it by returning all possible valid IP address combinations.",
        "tags": ["strings", "backtracking", "tcs-digital"]
    },

    # ---- Flipkart / Swiggy / Zomato (Product-Based / E-commerce & Food Tech) ----
    {
        "id": "ind_flipkart_001",
        "type": "system_design",
        "company": "Flipkart",
        "role": "SDE1",
        "difficulty": "hard",
        "question": "Design Flipkart's Flash Sale architecture (like the Big Billion Days). How would you handle millions of concurrent user requests trying to buy limited inventory (say, 100 iPhones) without overselling?",
        "tags": ["system-design", "concurrency", "distributed-systems", "redis", "queues"]
    },
    {
        "id": "ind_swiggy_001",
        "type": "system_design",
        "company": "Swiggy",
        "role": "SDE1",
        "difficulty": "hard",
        "question": "Design the tracking delivery system for Swiggy. How do you stream the delivery executive's live location to the user app efficiently?",
        "tags": ["system-design", "websockets", "location-services", "kafka"]
    },
    {
        "id": "ind_zomato_001",
        "type": "dsa",
        "company": "Zomato",
        "role": "Software Engineer",
        "difficulty": "medium",
        "question": "You are given a list of restaurants and their delivery times. Write a function to merge overlapping delivery time intervals.",
        "tags": ["arrays", "sorting", "intervals"]
    },
    {
        "id": "ind_flipkart_002",
        "type": "dsa",
        "company": "Flipkart",
        "role": "SDE2",
        "difficulty": "hard",
        "question": "Machine Coding Round: Design and implement an in-memory Key-Value store with transactions (Begin, Set, Get, Delete, Commit, Rollback). Provide clean, object-oriented code.",
        "tags": ["machine-coding", "oops", "data-structures", "design-patterns"]
    },
    {
        "id": "ind_swiggy_002",
        "type": "behavioral",
        "company": "Swiggy",
        "role": "SDE1",
        "difficulty": "medium",
        "question": "At Swiggy, we bias for action. Tell me about a time you had to make a critical engineering decision with incomplete information.",
        "tags": ["leadership", "decision-making", "behavioral"]
    },
    {
        "id": "ind_zomato_002",
        "type": "company_specific",
        "company": "Zomato",
        "role": "Frontend Engineer",
        "difficulty": "medium",
        "question": "Explain React's Virtual DOM. How does React's reconciliation algorithm (Diffing) optimize rendering for a list of restaurants updated in real-time?",
        "tags": ["react", "frontend", "dom"]
    },

    # ---- Cred / Paytm / PhonePe (Fintech Giants) ----
    {
        "id": "ind_cred_001",
        "type": "system_design",
        "company": "Cred",
        "role": "Backend Engineer",
        "difficulty": "hard",
        "question": "How would you design a highly reliable payment reconciliation system that handles millions of credit card bill payments daily, ensuring zero dropped transactions?",
        "tags": ["system-design", "fintech", "reliability", "database-transactions"]
    },
    {
        "id": "ind_phonepe_001",
        "type": "dsa",
        "company": "PhonePe",
        "role": "SDE1",
        "difficulty": "medium",
        "question": "Write a function to detect a cycle in a directed graph representing money transfers between users (to detect potentially fraudulent cyclic transactions).",
        "tags": ["graphs", "dfs", "cycle-detection"]
    },
    {
        "id": "ind_paytm_001",
        "type": "company_specific",
        "company": "Paytm",
        "role": "Software Engineer",
        "difficulty": "medium",
        "question": "Explain the difference between clustered and non-clustered indexes. How do they affect read and write performance in a high-throughput transactional database?",
        "tags": ["database", "sql", "performance"]
    },
    {
        "id": "ind_cred_002",
        "type": "behavioral",
        "company": "Cred",
        "role": "SDE1",
        "difficulty": "hard",
        "question": "Cred values a high-trust, high-performance culture. Describe a situation where you challenged a senior engineer's design choice. How did you handle the pushback?",
        "tags": ["communication", "conflict", "behavioral"]
    },

    # ---- Reliance Jio / Ola / OYO ----
    {
        "id": "ind_ola_001",
        "type": "system_design",
        "company": "Ola",
        "role": "SDE2",
        "difficulty": "hard",
        "question": "Design Ola's cab allocation algorithm. How do you efficiently find the nearest available 5 drivers for a user within a 2km radius?",
        "tags": ["system-design", "geospatial", "quadtree", "algorithms"]
    },
    {
        "id": "ind_jio_001",
        "type": "dsa",
        "company": "Reliance Jio",
        "role": "Software Engineer",
        "difficulty": "medium",
        "question": "Given an array of network packet sizes, write a function to find the contiguous subarray with the maximum sum (Kadane’s Algorithm).",
        "tags": ["arrays", "dynamic-programming", "jio"]
    },
    {
        "id": "ind_oyo_001",
        "type": "company_specific",
        "company": "OYO",
        "role": "Backend Engineer",
        "difficulty": "medium",
        "question": "What is the CAP Theorem? In a hotel booking system like OYO, would you choose Consistency or Availability during a network partition, and why?",
        "tags": ["distributed-systems", "cap-theorem", "architecture"]
    },
    {
        "id": "ind_ola_002",
        "type": "dsa",
        "company": "Ola",
        "role": "SDE1",
        "difficulty": "hard",
        "question": "Find the shortest path in a 2D grid from source to destination (representing a map) where some cells are blocked by traffic. Which algorithm would you use and why?",
        "tags": ["graphs", "bfs", "pathfinding", "a-star"]
    }
]

def get_questions_dataset():
    """Return the dataset for RAG ingestion."""
    return INTERVIEW_QUESTIONS 
