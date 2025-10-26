from sqlalchemy.orm import Session
from app.Base import Assignment, Submission, Certificate
from app.basemodels import AssignmentOut, SubmissionOut, CertificateOut
from datetime import datetime

# ---------------- Assignment Methods ----------------
def create_assignment(db: Session, title: str, description: str, due_date: datetime, course: str):
    new_assignment = Assignment(title=title, description=description, due_date=due_date, course=course)
    db.add(new_assignment)
    db.commit()
    db.refresh(new_assignment)
    return new_assignment

def get_assignments(db: Session):
    return db.query(Assignment).all()

# ---------------- Submission Methods ----------------
def submit_assignment(db: Session, assignment_id: int, student_id: int, file_url: str):
    new_submission = Submission(
        assignment_id=assignment_id,
        student_id=student_id,
        file_url=file_url
    )
    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)
    return new_submission

def grade_submission(db: Session, submission_id: int, grade: str, plagiarism_score: int = 0):
    submission = db.query(Submission).filter(Submission.id == submission_id).first()
    if submission:
        submission.grade = grade
        submission.plagiarism_score = plagiarism_score
        db.commit()
        db.refresh(submission)
    return submission

# ---------------- Certificate Methods ----------------
def issue_certificate(db: Session, student_id: int, assignment_id: int, certificate_url: str):
    cert = Certificate(student_id=student_id, assignment_id=assignment_id, certificate_url=certificate_url)
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert
