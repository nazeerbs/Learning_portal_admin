from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.deps import get_db
from app.crud.modules_crud import create_module, get_module, list_modules_by_course, update_module, delete_module
from app.basemodels import ModuleCreate, ModuleUpdate, ModuleSchema
from typing import List

router = APIRouter(prefix="/module", tags=["Module"])

# Create module
@router.post("/course/{course_id}", response_model=ModuleSchema)
def router_create_module(course_id: int, module_data: ModuleCreate, db: Session = Depends(get_db)):
    module = create_module(
        db,
        course_id,
        title=module_data.title,
        description=module_data.description,
        position=module_data.position
    )
    return module

# Get all modules by course
@router.get("/course/{course_id}", response_model=List[ModuleSchema])
def router_list_modules(course_id: int, db: Session = Depends(get_db)):
    modules = list_modules_by_course(db, course_id)
    return modules

# Get single module
@router.get("/{module_id}", response_model=ModuleSchema)
def router_get_module(module_id: int, db: Session = Depends(get_db)):
    module = get_module(db, module_id)
    return module

# Update module
@router.put("/{module_id}", response_model=ModuleSchema)
def router_update_module(module_id: int, module_data: ModuleUpdate, db: Session = Depends(get_db)):
    module = get_module(db, module_id)
    updated_module = update_module(
        db,
        module,
        title=module_data.title,
        description=module_data.description,
        position=module_data.position
    )
    return updated_module

# Delete module
@router.delete("/{module_id}")
def router_delete_module(module_id: int, db: Session = Depends(get_db)):
    module = get_module(db, module_id)
    delete_module(db, module)
    return {"detail": "Module deleted successfully"}
