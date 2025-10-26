import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.deps import get_db
from app.Base import Material,MaterialStatusEnum,UserRole
from app.basemodels import MaterialCreate, MaterialResponse, MaterialUpdate
from app.crud import material_crud 
from app.deps import role_checker

router = APIRouter(prefix="/materials", tags=["Materials"])

UPLOAD_DIR = "uploads/materials"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ----------------- UPLOAD MATERIAL -----------------
@router.post("/upload", response_model=MaterialResponse)
def upload_material(
    file: UploadFile = File(...),
    module_id: int = Form(None),
    lesson_id: int = Form(None),
    db: Session = Depends(get_db),
    user = Depends(role_checker([UserRole.admin]))
):
    file_path = os.path.join(UPLOAD_DIR, f"{file.filename}")
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    material_in = MaterialCreate(
        file_name=file.filename,
        file_url=file_path,
        module_id=module_id,
        lesson_id=lesson_id,
        mime_type=file.content_type
    )
    material = material_crud.create_material(db, material_in)
    response = MaterialResponse.from_orm(material)
    response.preview_url = f"/materials/download/{material.id}"
    return response

# ----------------- LIST ALL MATERIALS -----------------
@router.get("/list", response_model=list[MaterialResponse])
def list_materials(db: Session = Depends(get_db)):
    materials = material_crud.get_all_materials(db)
    response = []
    for m in materials:
        r = MaterialResponse.from_orm(m)
        r.preview_url = f"/materials/download/{m.id}"
        response.append(r)
    return response

# ----------------- UPDATE MATERIAL STATUS -----------------
@router.patch("/{material_id}/status")
def update_material_status(
    material_id: int,
    status: MaterialStatusEnum,
    db: Session = Depends(get_db),
     user = Depends(role_checker([UserRole.admin]))
):
    """
    Update the status of an instructor-uploaded material.
    Allowed values: approved, rejected
    Only admins can update.
    """
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    
    material.status = status.value
    db.commit()
    db.refresh(material)

    return {
        "message": f"Material '{material.file_name}' status updated successfully",
        "material_id": material.id,
        "new_status": material.status
    }

# ----------------- DELETE MATERIAL -----------------
@router.delete("/{material_id}")
def delete_material(material_id: int, db: Session = Depends(get_db),  user = Depends(role_checker([UserRole.admin]))):
    material = material_crud.delete_material(db, material_id)
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    return {"message": f"Material '{material.file_name}' deleted successfully"}

# ----------------- DOWNLOAD MATERIAL -----------------
@router.get("/download/{material_id}")
def download_material(material_id: int, db: Session = Depends(get_db)):
    material = material_crud.get_material(db, material_id)
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    # Optional: restrict non-admin to approved materials only
    # if getattr(user, "role", None) != "admin" and material.status != "approved":
    #     raise HTTPException(status_code=403, detail="Material not approved for download")
    if not os.path.exists(material.file_url):
        raise HTTPException(status_code=404, detail="File not found on server")
    return FileResponse(material.file_url, filename=material.file_name, media_type=material.mime_type or "application/octet-stream")
