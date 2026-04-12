from fastapi import Depends, HTTPException, status

from app.api.routes.auth import read_current_user

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict[str, str] = Depends(read_current_user)):
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Operation not permitted"
            )
        return current_user
    return role_checker
