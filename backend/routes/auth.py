from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models.user import User
from schemas import UserRegister, UserLogin, Token
from utils.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists."
        )

    # Create new user
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        school_id=user_data.school_id,
        class_grade=user_data.class_grade,
        section=user_data.section,
        roll_no=user_data.roll_no,
        gender=user_data.gender,
        birth_date=user_data.birth_date
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Issue JWT token immediately on registration
    access_token = create_access_token(subject=new_user.id, role=new_user.role)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": new_user.role,
        "name": new_user.name,
        "email": new_user.email,
        "student_id": new_user.id if new_user.role == "Student" else None
    }

@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    
    # Verify presence and password hashing match
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create JWT
    access_token = create_access_token(subject=user.id, role=user.role)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "name": user.name,
        "email": user.email,
        "student_id": user.id if user.role == "Student" else None
    }
