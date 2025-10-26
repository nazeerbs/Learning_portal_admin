import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path
import jinja2

from app.config import settings
from app.security import (
    generate_email_verification_token, 
    generate_password_reset_token
)

template_dir = Path(__file__).resolve().parent / "app" / "templates"
jinja_env = jinja2.Environment(loader=jinja2.FileSystemLoader(template_dir))

def send_email(to_email: str, subject: str, message_html: str):
    msg = MIMEMultipart()
    msg['From'] = settings.EMAILS_FROM_EMAIL
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.attach(MIMEText(message_html, 'html'))
    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
            print(f"--- Successfully sent email to {to_email} ---")
    except Exception as e:
        print(f"--- FAILED to send email to {to_email} ---")
        print(f"Error: {e}")

def send_email_from_template(to_email: str, template_name: str, context: dict):
    template_path = template_dir / template_name
    if not template_path.is_file():
        print(f"ERROR: Email template not found at {template_path}")
        return
    try:
        template = jinja_env.get_template(template_name)
        subject = context.get("subject", "A message from GenAI99")
        html_content = template.render(context)
        send_email(to_email=to_email, subject=subject, message_html=html_content)
    except Exception as e:
        print(f"An error occurred while rendering or sending email: {e}")

def send_otp_email(email_to: str, otp_code: str):
    subject = "Your GenAI99 Verification Code"
    context = {"subject": subject, "otp_code": otp_code}
    send_email_from_template(email_to, "send_otp.html", context)

def send_new_account_email(email_to: str):
    token = generate_email_verification_token(email=email_to)
    context = {
        "subject": "Welcome to GenAI99 - Verify Your Account",
        "verification_link": f"{settings.FRONTEND_URL}/verify-email?token={token}",
        "expire_hours": settings.EMAIL_VERIFICATION_TOKEN_EXPIRE_HOURS
    }
    send_email_from_template(email_to, "verify_email.html", context)

def send_reset_password_email(email_to: str):
    token = generate_password_reset_token(email=email_to)
    context = {
        "subject": "GenAI99 - Password Reset Request",
        "reset_link": f"{settings.FRONTEND_URL}/reset-password?token={token}",
        "expire_minutes": settings.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES
    }
    send_email_from_template(email_to, "password_reset.html", context)

def send_password_changed_notice_email(email_to: str):
    context = {"subject": "Your GenAI99 Password Has Been Changed", "email_to": email_to}
    send_email_from_template(email_to, "password_changed_notice.html", context)