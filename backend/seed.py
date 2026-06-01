import bcrypt
from datetime import datetime
from database import SessionLocal, Base, engine
from models import School, Subject, Topic, User, ExamTemplate

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def seed_database():
    # Re-create tables to pick up new schema changes (board columns)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("[INFO] Seeding ASTRA Database with Multi-Board Architectures...")

        # --- 1. SEED 6 SCHOOLS (representing all 6 target boards) ---
        schools_data = [
            {"name": "Delhi Public School, Pune", "city": "Pune", "board": "CBSE", "plan": "Premium"},
            {"name": "St. Mary's Academy, Pune", "city": "Pune", "board": "ICSE", "plan": "Premium"},
            {"name": "UP Inter College, Lucknow", "city": "Lucknow", "board": "UP Board", "plan": "Standard"},
            {"name": "Maharashtra High School, Mumbai", "city": "Mumbai", "board": "Maharashtra", "plan": "Standard"},
            {"name": "Karnataka Model School, Bangalore", "city": "Bangalore", "board": "Karnataka", "plan": "Free"},
            {"name": "Delhi Government Senior Secondary School", "city": "Dwarka", "board": "Delhi", "plan": "Free"}
        ]
        
        schools = {}
        for s_data in schools_data:
            school = School(
                name=s_data["name"],
                city=s_data["city"],
                board=s_data["board"],
                plan=s_data["plan"]
            )
            db.add(school)
            db.flush()
            schools[s_data["board"]] = school
            print(f"[SUCCESS] Created School: {school.name} ({school.board})")

        # --- 2. SEED CORE SUBJECTS ---
        subjects_data = [
            {"name": "Mathematics", "icon": "📐"},
            {"name": "Science", "icon": "🧪"},
            {"name": "English", "icon": "📚"},
            {"name": "Social Studies", "icon": "🌍"}
        ]
        
        subjects = {}
        for sub_data in subjects_data:
            subject = Subject(name=sub_data["name"], icon=sub_data["icon"], board="All")
            db.add(subject)
            db.flush()
            subjects[sub_data["name"]] = subject

        # --- 3. SEED BOARD-SPECIFIC SYLLABUS TOPICS ---
        
        # --- CBSE Mathematics & Science ---
        cbse_math = ["Algebra & Linear Equations", "Quadratic Equations", "Arithmetic Progression", "Coordinate Geometry", "Trigonometry", "Surface Areas & Volumes"]
        cbse_science = ["Chemical Reactions & Equations", "Acids, Bases & Salts", "Life Processes (Biology)", "Light - Reflection & Refraction (Physics)", "Electricity"]
        for t in cbse_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="CBSE"))
        for t in cbse_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="CBSE"))

        # --- ICSE Mathematics & Science ---
        icse_math = ["GST & Commercial Math", "Banking & Recurrent Deposits", "Linear Inequations", "Quadratic Equations (CISCE)", "Section & Midpoint Formula", "Trigonometrical Identities"]
        icse_science = ["Chemical Bonding", "Analytical Chemistry", "Cell Division (Biology)", "Force, Work, Power & Energy (Physics)", "Light & Spectrum"]
        for t in icse_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="ICSE"))
        for t in icse_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="ICSE"))

        # --- UP Board Mathematics & Science ---
        up_math = ["Real Numbers (वास्तविक संख्याएं)", "Polynomials (बहुपद)", "Pair of Linear Equations", "Quadratic Equations", "Coordinate Geometry"]
        up_science = ["Chemical Reactions (रासायनिक अभिक्रियाएं)", "Acids, Bases & Salts", "Metals & Non-metals", "Life Processes (जैव प्रक्रम)", "Control & Coordination"]
        for t in up_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="UP Board"))
        for t in up_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="UP Board"))

        # --- Maharashtra Mathematics & Science ---
        maha_math = ["Algebra: Financial Planning", "Algebra: Quadratic Equations", "Geometry: Similarity", "Geometry: Pythagoras Theorem", "Geometry: Trigonometry"]
        maha_science = ["Science I: Gravitation", "Science I: Chemical Reactions", "Science II: Heredity & Evolution", "Science II: Life Processes"]
        for t in maha_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="Maharashtra"))
        for t in maha_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="Maharashtra"))

        # --- Karnataka Mathematics & Science ---
        kar_math = ["Arithmetic Progressions", "Triangles & Geometry", "Pair of Linear Equations", "Circles", "Coordinate Geometry"]
        kar_science = ["Chemical Reactions & Equations", "Acids, Bases & Salts", "Life Processes", "Control & Coordination", "Electricity"]
        for t in kar_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="Karnataka"))
        for t in kar_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="Karnataka"))

        # --- Delhi Board Mathematics & Science ---
        delhi_math = ["Real Numbers", "Polynomials", "Trigonometry Basics", "Coordinate Geometry", "Statistics"]
        delhi_science = ["Chemical Reactions", "Metals & Non-metals", "Life Processes", "Light & Reflection", "Electricity"]
        for t in delhi_math:
            db.add(Topic(subject_id=subjects["Mathematics"].id, name=t, difficulty="Medium", board="Delhi"))
        for t in delhi_science:
            db.add(Topic(subject_id=subjects["Science"].id, name=t, difficulty="Medium", board="Delhi"))

        # --- Generic English & Social Studies Topics seeded for All boards ---
        eng_topics = ["Reading Comprehension", "Grammar: Tenses & Modals", "Active & Passive Voice", "Literature Prose"]
        soc_topics = ["Nationalism in India", "Power Sharing & Federalism", "Sectors of the Indian Economy"]
        for board_name in ["CBSE", "ICSE", "UP Board", "Maharashtra", "Karnataka", "Delhi"]:
            for t in eng_topics:
                db.add(Topic(subject_id=subjects["English"].id, name=t, difficulty="Medium", board=board_name))
            for t in soc_topics:
                db.add(Topic(subject_id=subjects["Social Studies"].id, name=t, difficulty="Medium", board=board_name))

        print("[SUCCESS] Seeded Multi-Board Syllabus Topics.")

        # --- 4. CREATE CORE USERS AND REPRESENTATIVE STUDENTS PER SCHOOL ---
        
        # Add a default teacher for CBSE (DPS)
        teacher_cbse = User(
            school_id=schools["CBSE"].id,
            name="Dr. Priya Nair",
            email="teacher@astra.com",
            password_hash=hash_password("password123"),
            role="Teacher"
        )
        db.add(teacher_cbse)

        # Add a default coach for CBSE (DPS)
        coach_cbse = User(
            school_id=schools["CBSE"].id,
            name="Rajesh Kumar",
            email="coach@astra.com",
            password_hash=hash_password("password123"),
            role="Coach"
        )
        db.add(coach_cbse)

        # Add representative students for ALL boards
        students_seeding = [
            {"name": "Aarav Sharma", "email": "student1@astra.com", "board": "CBSE", "gender": "Male"},
            {"name": "Ananya Iyer", "email": "student2@astra.com", "board": "CBSE", "gender": "Female"},
            {"name": "Rohan D'Souza", "email": "student_icse@astra.com", "board": "ICSE", "gender": "Male"},
            {"name": "Sneha Patil", "email": "student_maha@astra.com", "board": "Maharashtra", "gender": "Female"},
            {"name": "Amit Mishra", "email": "student_up@astra.com", "board": "UP Board", "gender": "Male"},
            {"name": "Karthik Gowda", "email": "student_kar@astra.com", "board": "Karnataka", "gender": "Male"},
            {"name": "Neha Aggarwal", "email": "student_delhi@astra.com", "board": "Delhi", "gender": "Female"}
        ]

        for i, s_seed in enumerate(students_seeding):
            student = User(
                school_id=schools[s_seed["board"]].id,
                name=s_seed["name"],
                email=s_seed["email"],
                password_hash=hash_password("student123"),
                role="Student",
                class_grade="10",
                section="A",
                roll_no=i + 1,
                gender=s_seed["gender"],
                birth_date=datetime(2011, 4, 15)
            )
            db.add(student)

        # --- 5. SEED DEFAULT EXAM TEMPLATES FOR HTR GRADING ---
        print("[INFO] Seeding default Exam Templates for CBSE HTR grading...")
        
        # Get Science subject and some science topics
        science_subject = subjects["Science"]
        life_processes_topic = db.query(Topic).filter(Topic.subject_id == science_subject.id, Topic.name.like("%Life Processes%")).first()
        light_topic = db.query(Topic).filter(Topic.subject_id == science_subject.id, Topic.name.like("%Light%")).first()
        
        # Get Math subject and some math topics
        math_subject = subjects["Mathematics"]
        trig_topic = db.query(Topic).filter(Topic.subject_id == math_subject.id, Topic.name.like("%Trigonometry%")).first()
        algebra_topic = db.query(Topic).filter(Topic.subject_id == math_subject.id, Topic.name.like("%Algebra%")).first()
        
        science_template = ExamTemplate(
            subject_id=science_subject.id,
            exam_name="Class 10 CBSE Science Midterm",
            class_grade="10",
            max_score=10,
            rubric_json=[
                {
                    "q_no": 1,
                    "question": "What is photosynthesis? Write its chemical equation.",
                    "max_marks": 5.0,
                    "rubric": "Photosynthesis is the process of food making in plants. Chemical equation must be: 6CO2 + 6H2O + light -> C6H12O6 + 6O2.",
                    "topic_id": life_processes_topic.id if life_processes_topic else None
                },
                {
                    "q_no": 2,
                    "question": "State the laws of reflection of light.",
                    "max_marks": 5.0,
                    "rubric": "1. Angle of incidence equals angle of reflection. 2. Incident ray, reflected ray, and normal lie on the same plane.",
                    "topic_id": light_topic.id if light_topic else None
                }
            ]
        )
        db.add(science_template)
        
        math_template = ExamTemplate(
            subject_id=math_subject.id,
            exam_name="Class 10 CBSE Mathematics Unit Test",
            class_grade="10",
            max_score=10,
            rubric_json=[
                {
                    "q_no": 1,
                    "question": "Evaluate sin 30 + cos 60.",
                    "max_marks": 5.0,
                    "rubric": "sin 30 = 0.5, cos 60 = 0.5. sum = 0.5 + 0.5 = 1.0.",
                    "topic_id": trig_topic.id if trig_topic else None
                },
                {
                    "q_no": 2,
                    "question": "Solve the linear equation: 2x + 5 = 15.",
                    "max_marks": 5.0,
                    "rubric": "2x = 10 -> x = 5.",
                    "topic_id": algebra_topic.id if algebra_topic else None
                }
            ]
        )
        db.add(math_template)
        db.flush()
        print(f"[SUCCESS] Seeded Exam Templates: {science_template.exam_name}, {math_template.exam_name}")

        db.commit()
        print("[SUCCESS] Seeded Multi-Board School Profiles and Users successfully!")
        print("[INFO] Database completely initialized. Ready for Phase 3 testing!")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Seeding failed: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
